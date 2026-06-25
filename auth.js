import NextAuth from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import { authConfig } from './auth.config'
import { runQuery, isNeo4jConfigured } from './lib/neo4j'
import neo4j from 'neo4j-driver'

async function getUser(email) {
  try {
    if (!isNeo4jConfigured()) {
      console.error('Neo4j is not configured. Cannot look up user.')
      return null
    }
    const result = await runQuery(
      `MATCH (u:User {email: $email}) RETURN u.id as id, u.email as email, u.password as password, u.name as name`,
      { email }
    )

    if (!result || result.length === 0) {
      console.log('Error No user found for email:', email)
      return null
    }

    const user = result[0]
    console.log('User found:', { id: user.id, email: user.email, name: user.name })
    return user
  } catch (error) {
    console.error('Failed to fetch user:', error)
    return null
  }
}

async function createUser(email, password, name) {
  try {
    const hashedPassword = await bcrypt.hash(password, 10)
    const userId = `user-${Date.now()}`

    console.log('Creating user:', { email, name, userId })

    const result = await runQuery(
      `CREATE (u:User {
        id: $userId,
        email: $email,
        password: $password,
        name: $name,
        createdAt: timestamp()
      })
      RETURN u.id as id, u.email as email, u.name as name`,
      {
        userId,
        email,
        password: hashedPassword,
        name
      }
    )

    console.log('User created successfully:', result[0])
    return result[0] || { id: userId, email, name }
  } catch (error) {
    console.error('Failed to create user:', error)
    throw new Error('Failed to create user.')
  }
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        console.log('🔐 Login attempt for:', credentials?.email)

        if (!credentials?.email || !credentials?.password) {
          console.log('Error Missing credentials')
          return null
        }

        const user = await getUser(credentials.email)

        if (!user) {
          console.log('Error User not found')
          return null
        }

        const passwordsMatch = await bcrypt.compare(
          credentials.password,
          user.password
        )

        if (!passwordsMatch) {
          console.log('Error Password mismatch')
          return null
        }

        console.log(' Login successful for:', user.email)
        return {
          id: user.id,
          email: user.email,
          name: user.name,
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.email = user.email
        token.name = user.name
      }
      return token
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id
        session.user.email = token.email
        session.user.name = token.name
      }
      return session
    },
  },
  session: {
    strategy: 'jwt',
  },
})

export { createUser }
