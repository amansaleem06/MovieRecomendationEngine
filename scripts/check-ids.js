const path = require('path')
require('dotenv').config({ path: path.resolve(process.cwd(), '.env.local') })
const neo4j = require('neo4j-driver')

const driver = neo4j.driver(
  process.env.NEO4J_URI,
  neo4j.auth.basic(process.env.NEO4J_USER, process.env.NEO4J_PASSWORD)
)

async function main() {
  const session = driver.session()
  try {
    const result = await session.run('MATCH (m:Movie) RETURN m.id AS id, m.title AS title LIMIT 5')
    console.log('Sample movies in DB:')
    for (const r of result.records) {
      const id = r.get('id')
      console.log('  raw:', id, '| isInt:', neo4j.isInt(id), '| typeof:', typeof id, '| title:', r.get('title'))
    }

    const count = await session.run('MATCH (m:Movie) RETURN count(m) AS c')
    console.log('\nTotal movies:', count.records[0].get('c').toNumber())

    const genreCount = await session.run('MATCH ()-[r:IN_GENRE]->() RETURN count(r) AS c')
    console.log('Total IN_GENRE relationships:', genreCount.records[0].get('c').toNumber())

    const ghostCheck = await session.run(`
      MATCH (m:Movie) WHERE NOT EXISTS { MATCH (m)-[:IN_GENRE]->() }
      RETURN count(m) AS c
    `)
    console.log('Movies with NO genres (ghost nodes):', ghostCheck.records[0].get('c').toNumber())
  } finally {
    await session.close()
    await driver.close()
  }
}

main().catch(e => { console.error(e); process.exit(1) })
