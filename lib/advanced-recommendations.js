import { runQuery, formatMovieFromNeo4j } from '@/lib/neo4j'
import neo4j from 'neo4j-driver'

/**
 * Advanced collaborative-filtering recommendations.
 * Finds users with similar taste, then surfaces movies they liked that the
 * current user hasn't seen yet.
 */
export async function getAdvancedRecommendations(userId, count = 20) {
  try {
    // Step 1: find movies the user already rated / bookmarked
    const seenRows = await runQuery(
      `MATCH (u:User {id: $userId})-[:RATED|BOOKMARKED]->(m:Movie) RETURN m.id AS id`,
      { userId }
    )
    const seenIds = seenRows.map((r) => neo4j.int(r.id))

    // Step 2: collaborative filtering — users who liked the same movies
    const cfQuery = `
      MATCH (u:User {id: $userId})-[r1:RATED]->(m:Movie)
      WHERE r1.rating >= 3
      MATCH (other:User)-[r2:RATED]->(m)
      WHERE other.id <> $userId AND r2.rating >= 3
      WITH other, count(m) AS commonMovies
      ORDER BY commonMovies DESC
      LIMIT 10
      MATCH (other)-[r3:RATED]->(rec:Movie)
      WHERE r3.rating >= 4 AND NOT rec.id IN $seenIds
      WITH rec, sum(r3.rating) AS score, count(r3) AS votes
      OPTIONAL MATCH (rec)-[:IN_GENRE]->(g:Genre)
      WITH rec, score, votes, collect(g.name) AS genres
      RETURN rec.id AS id, rec.title AS title, rec.releaseYear AS releaseYear,
             rec.imageUrl AS imageUrl, rec.synopsis AS synopsis, genres AS genre,
             rec.voteAverage AS voteAverage
      ORDER BY score DESC, votes DESC
      LIMIT $count
    `

    const records = await runQuery(cfQuery, {
      userId,
      seenIds,
      count: neo4j.int(count),
    })

    if (records.length > 0) {
      return records.map(formatMovieFromNeo4j)
    }

    // Fallback: genre-based recommendations
    const genreQuery = `
      MATCH (u:User {id: $userId})-[r:RATED]->(m:Movie)
      WHERE r.rating >= 3
      MATCH (m)-[:IN_GENRE]->(g:Genre)
      WITH g, avg(r.rating) AS avgRating
      ORDER BY avgRating DESC
      LIMIT 5
      MATCH (rec:Movie)-[:IN_GENRE]->(g)
      WHERE NOT rec.id IN $seenIds
      WITH rec, count(g) AS genreMatches
      OPTIONAL MATCH (rec)-[:IN_GENRE]->(genre:Genre)
      WITH rec, genreMatches, collect(genre.name) AS genres
      RETURN rec.id AS id, rec.title AS title, rec.releaseYear AS releaseYear,
             rec.imageUrl AS imageUrl, rec.synopsis AS synopsis, genres AS genre,
             rec.voteAverage AS voteAverage
      ORDER BY genreMatches DESC, rec.voteAverage DESC
      LIMIT $count
    `

    const fallback = await runQuery(genreQuery, {
      userId,
      seenIds,
      count: neo4j.int(count),
    })

    return fallback.map(formatMovieFromNeo4j)
  } catch (error) {
    console.error('Error in getAdvancedRecommendations:', error)
    return []
  }
}

/**
 * Returns the user's top genre preferences sorted by average rating.
 */
export async function getGenreRecommendations(userId) {
  try {
    const query = `
      MATCH (u:User {id: $userId})-[r:RATED]->(m:Movie)-[:IN_GENRE]->(g:Genre)
      WITH g.name AS genre, avg(r.rating) AS avgRating, count(r) AS ratingCount
      WHERE ratingCount >= 1
      RETURN genre, avgRating, ratingCount
      ORDER BY avgRating DESC, ratingCount DESC
      LIMIT 10
    `

    const records = await runQuery(query, { userId })
    return records.map((r) => ({
      genre: r.genre,
      avgRating: r.avgRating,
      ratingCount: r.ratingCount,
    }))
  } catch (error) {
    console.error('Error in getGenreRecommendations:', error)
    return []
  }
}
