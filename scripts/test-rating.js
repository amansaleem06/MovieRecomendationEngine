const path = require('path')
require('dotenv').config({ path: path.resolve(process.cwd(), '.env.local') })
const neo4j = require('neo4j-driver')

const driver = neo4j.driver(
  process.env.NEO4J_URI,
  neo4j.auth.basic(process.env.NEO4J_USER, process.env.NEO4J_PASSWORD),
  { disableLosslessIntegers: true }
)

async function main() {
  const session = driver.session()
  try {
    const sample = await session.run('MATCH (m:Movie) RETURN m.id AS id, m.title AS title LIMIT 1')
    const movieId = sample.records[0].get('id')
    const title = sample.records[0].get('title')
    console.log(`Testing with movie: "${title}" (id=${movieId}, type=${typeof movieId})`)

    const testUserId = 'test-user-' + Date.now()

    const result = await session.run(
      `MATCH (m:Movie {id: $movieId})
       MERGE (u:User {id: $userId})
       MERGE (u)-[r:RATED]->(m)
       SET r.rating = $rating, r.timestamp = timestamp()
       RETURN r.rating AS rating`,
      { userId: testUserId, movieId: neo4j.int(movieId), rating: 5.0 }
    )

    if (result.records.length === 0) {
      console.log('FAILED: MATCH found no movie')
    } else {
      console.log('SUCCESS: Rating saved, r.rating =', result.records[0].get('rating'))
    }

    await session.run('MATCH (u:User {id: $userId}) DETACH DELETE u', { userId: testUserId })
    console.log('Cleaned up test user')
  } finally {
    await session.close()
    await driver.close()
  }
}

main().catch(e => { console.error(e); process.exit(1) })
