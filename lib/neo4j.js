import neo4j from 'neo4j-driver'

let driver = null

function getDriver() {
  if (driver) return driver

  const uri = process.env.NEO4J_URI
  const user = process.env.NEO4J_USER
  const password = process.env.NEO4J_PASSWORD

  if (!uri || !user || !password) return null

  driver = neo4j.driver(uri, neo4j.auth.basic(user, password), {
    maxConnectionLifetime: 3 * 60 * 60 * 1000,
    maxConnectionPoolSize: 50,
    connectionAcquisitionTimeout: 2 * 60 * 1000,
  })

  return driver
}

export function isNeo4jConfigured() {
  return !!(
    process.env.NEO4J_URI &&
    process.env.NEO4J_USER &&
    process.env.NEO4J_PASSWORD
  )
}

export async function runQuery(query, params = {}) {
  const d = getDriver()
  if (!d) throw new Error('Neo4j not configured')

  const session = d.session()
  try {
    const result = await session.run(query, params)
    return result.records.map((record) => {
      const obj = {}
      for (const key of record.keys) {
        obj[key] = convertNeo4jValue(record.get(key))
      }
      return obj
    })
  } finally {
    await session.close()
  }
}

function convertNeo4jValue(val) {
  if (val === null || val === undefined) return val
  if (neo4j.isInt(val)) return val.toNumber()
  if (Array.isArray(val)) return val.map(convertNeo4jValue)
  if (
    typeof val === 'object' &&
    val !== null &&
    typeof val.properties === 'object'
  ) {
    // Neo4j Node
    return convertNeo4jValue(val.properties)
  }
  if (typeof val === 'object') {
    const out = {}
    for (const [k, v] of Object.entries(val)) {
      out[k] = convertNeo4jValue(v)
    }
    return out
  }
  return val
}

export function formatMovieFromNeo4j(record) {
  return {
    id: record.id,
    title: record.title || 'Unknown',
    releaseYear: record.releaseYear ?? null,
    imageUrl: record.imageUrl || '/placeholder.svg?height=400&width=300',
    synopsis: record.synopsis || 'No synopsis available.',
    genre: Array.isArray(record.genre) ? record.genre.filter(Boolean) : [],
    voteAverage: record.voteAverage ?? null,
    rating: record.rating ?? undefined,
  }
}
