import { runQuery, formatMovieFromNeo4j } from "./neo4j"
import neo4j from "neo4j-driver"

// Fetch movies with optional filtering
export async function fetchMovies({ page = 1, limit = 20, genre = null, search = null } = {}) {
  try {
    const skip = (page - 1) * limit

    let query = `
      MATCH (m:Movie)
    `

    const params = { 
      skip: neo4j.int(skip), 
      limit: neo4j.int(limit) 
    }

    // Add genre filter if provided
    if (genre) {
      query += `
        MATCH (m)-[:IN_GENRE]->(g:Genre {name: $genre})
      `
      params.genre = genre
    }

    // Add search filter if provided
    if (search) {
      query += `
        WHERE toLower(m.title) CONTAINS toLower($search)
      `
      params.search = search
    }

    // Get total count for pagination
    const countQuery =
      query +
      `
      RETURN count(m) as total
    `
    const countResult = await runQuery(countQuery, params)
    const total = countResult[0]?.total || 0

    // Get movies with pagination
    query += `
      WITH m
      OPTIONAL MATCH (m)-[:IN_GENRE]->(g:Genre)
      WITH m, collect(g.name) as genres
      RETURN m.id as id, m.title as title, m.releaseYear as releaseYear, 
             m.imageUrl as imageUrl, m.synopsis as synopsis, genres,
             m.voteAverage as voteAverage
      ORDER BY m.title
      SKIP $skip LIMIT $limit
    `

    const records = await runQuery(query, params)
    const movies = records.map(formatMovieFromNeo4j)

    return {
      movies,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    }
  } catch (error) {
    console.error("Error fetching movies:", error)
    throw error
  }
}

// Fetch a single movie by ID
export async function fetchMovieById(id) {
  try {
    const query = `
      MATCH (m:Movie {id: $id})
      OPTIONAL MATCH (m)-[:IN_GENRE]->(g:Genre)
      WITH m, collect(g.name) as genres
      RETURN m.id as id, m.title as title, m.releaseYear as releaseYear, 
             m.imageUrl as imageUrl, m.synopsis as synopsis, genres,
             m.voteAverage as voteAverage
    `

    const records = await runQuery(query, { id: neo4j.int(Number.parseInt(id)) })

    if (records.length === 0) {
      return { movie: null }
    }

    return { movie: formatMovieFromNeo4j(records[0]) }
  } catch (error) {
    console.error(`Error fetching movie ${id}:`, error)
    throw error
  }
}

// Get recommendations based on user ratings
export async function getRecommendations(userRatings = [], count = 20) {
  try {
    // If no ratings, return popular movies
    if (!userRatings || userRatings.length === 0) {
      const query = `
        MATCH (m:Movie)
        WHERE m.voteAverage IS NOT NULL
        OPTIONAL MATCH (m)-[:IN_GENRE]->(g:Genre)
        WITH m, collect(g.name) as genres
        RETURN m.id as id, m.title as title, m.releaseYear as releaseYear, 
               m.imageUrl as imageUrl, m.synopsis as synopsis, genres,
               m.voteAverage as voteAverage
        ORDER BY m.voteAverage DESC
        LIMIT $count
      `

      const records = await runQuery(query, { count: neo4j.int(count) })
      return { recommendations: records.map(formatMovieFromNeo4j) }
    }

    // Get rated movie IDs
    const ratedMovieIds = userRatings.map((r) => r.movieId)

    // Content-based recommendation: Find movies with similar genres to highly rated movies
    const query = `
      // Find genres of movies the user rated highly
      MATCH (m:Movie)
      WHERE m.id IN $ratedMovieIds
      MATCH (m)-[:IN_GENRE]->(g:Genre)
      WITH g, count(*) as genreCount
      
      // Find movies with those genres that the user hasn't rated
      MATCH (rec:Movie)-[:IN_GENRE]->(g)
      WHERE NOT rec.id IN $ratedMovieIds
      
      // Calculate a score based on genre matches
      WITH rec, count(g) as genreMatches
      
      // Get movie details
      OPTIONAL MATCH (rec)-[:IN_GENRE]->(genre:Genre)
      WITH rec, genreMatches, collect(genre.name) as genres
      
      // Return recommendations sorted by score
      RETURN rec.id as id, rec.title as title, rec.releaseYear as releaseYear, 
             rec.imageUrl as imageUrl, rec.synopsis as synopsis, genres,
             rec.voteAverage as voteAverage, genreMatches as score
      ORDER BY score DESC, rec.voteAverage DESC
      LIMIT $count
    `

    const records = await runQuery(query, { 
      ratedMovieIds: ratedMovieIds.map(id => neo4j.int(id)), 
      count: neo4j.int(count) 
    })
    return { recommendations: records.map(formatMovieFromNeo4j) }
  } catch (error) {
    console.error("Error getting recommendations:", error)
    throw error
  }
}

// Save a user rating
export async function saveRating(movieId, rating, userId = "current-user") {
  try {
    const query = `
      MERGE (u:User {id: $userId})
      MERGE (m:Movie {id: $movieId})
      MERGE (u)-[r:RATED]->(m)
      SET r.rating = $rating,
          r.timestamp = timestamp()
      RETURN r.rating as rating
    `

    await runQuery(query, { 
      userId, 
      movieId: neo4j.int(movieId), 
      rating: parseFloat(rating) 
    })

    // Also update localStorage for client-side access
    if (typeof window !== "undefined") {
      const savedRatings = localStorage.getItem("userRatings") || "[]"
      const ratings = JSON.parse(savedRatings)

      const existingIndex = ratings.findIndex((r) => r.movieId === movieId)
      if (existingIndex >= 0) {
        ratings[existingIndex].rating = rating
      } else {
        ratings.push({ movieId, rating })
      }

      localStorage.setItem("userRatings", JSON.stringify(ratings))
    }

    return { success: true }
  } catch (error) {
    console.error("Error saving rating:", error)
    throw error
  }
}

// Get user ratings
export async function getUserRatings(userId = "current-user") {
  try {
    const query = `
      MATCH (u:User {id: $userId})-[r:RATED]->(m:Movie)
      RETURN m.id as movieId, r.rating as rating
      ORDER BY r.timestamp DESC
    `

    const records = await runQuery(query, { userId })
    const ratings = records.map((record) => ({
      movieId: record.movieId,
      rating: record.rating,
    }))

    return { ratings }
  } catch (error) {
    console.error("Error fetching user ratings:", error)

    // Fallback to localStorage if Neo4j query fails
    if (typeof window !== "undefined") {
      const savedRatings = localStorage.getItem("userRatings") || "[]"
      return { ratings: JSON.parse(savedRatings) }
    }

    throw error
  }
}

// Get rated movies with details
export async function getRatedMoviesWithDetails(userId = "current-user") {
  try {
    const query = `
      MATCH (u:User {id: $userId})-[r:RATED]->(m:Movie)
      OPTIONAL MATCH (m)-[:IN_GENRE]->(g:Genre)
      WITH m, r, collect(g.name) as genres
      RETURN m.id as id, m.title as title, m.releaseYear as releaseYear, 
             m.imageUrl as imageUrl, m.synopsis as synopsis, genres as genre,
             m.voteAverage as voteAverage, r.rating as rating
      ORDER BY r.timestamp DESC
    `

    const records = await runQuery(query, { userId })
    const movies = records.map(formatMovieFromNeo4j)

    return { movies }
  } catch (error) {
    console.error("Error fetching rated movies:", error)

    // Fallback to mock data if Neo4j query fails
    if (typeof window !== "undefined") {
      const { getUserRatedMovies } = await import("./data")
      const ratedMovies = getUserRatedMovies()
      return { movies: ratedMovies }
    }

    throw error
  }
}

// Clear all user ratings
export async function clearUserRatings(userId = "current-user") {
  try {
    const query = `
      MATCH (u:User {id: $userId})-[r:RATED]->()
      DELETE r
      RETURN count(r) as deletedCount
    `

    const result = await runQuery(query, { userId })
    const deletedCount = result[0]?.deletedCount || 0

    // Also clear localStorage
    if (typeof window !== "undefined") {
      localStorage.removeItem("userRatings")
    }

    return { success: true, deletedCount }
  } catch (error) {
    console.error("Error clearing user ratings:", error)
    throw error
  }
}

// Get genre recommendations for a user
export async function getGenreRecommendations(userId = "current-user") {
  try {
    const query = `
      // Find genres the user has rated highly
      MATCH (u:User {id: $userId})-[r:RATED]->(m:Movie)-[:IN_GENRE]->(g:Genre)
      WHERE r.rating >= 4
      WITH g, count(*) as genreCount, avg(r.rating) as avgRating
      
      // Return top genres
      RETURN g.name as genre, genreCount, avgRating
      ORDER BY genreCount DESC, avgRating DESC
      LIMIT 5
    `

    const records = await runQuery(query, { userId })
    return records.map((record) => ({
      genre: record.genre,
      count: record.genreCount,
      averageRating: record.avgRating,
    }))
  } catch (error) {
    console.error("Error getting genre recommendations:", error)
    return []
  }
}
