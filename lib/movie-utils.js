// Parse MovieLens title format
export function parseMovieLensTitle(title) {
  if (!title) return { title: "Unknown", year: null }

  // Extract title and year (e.g., "Toy Story (1995)" -> { title: "Toy Story", year: "1995" })
  const match = title.match(/(.*)\s*$$(\d{4})$$/)
  if (match) {
    return {
      title: match[1].trim(),
      year: match[2],
    }
  }
  return { title, year: null }
}

// Parse genres from the MovieLens pipe-separated format
export function parseMovieLensGenres(genreString) {
  if (!genreString) return []
  return genreString.split("|").filter(Boolean)
}

// Get user's genre preferences based on ratings
export function getUserGenrePreferences(movies, userRatings) {
  const genrePreferences = {}

  // Get movies that user has rated
  const ratedMovies = userRatings
    .map((rating) => {
      const movie = movies.find((m) => m.id === rating.movieId)
      return movie ? { ...movie, userRating: rating.rating } : null
    })
    .filter(Boolean)

  // Count genre occurrences weighted by rating
  ratedMovies.forEach((movie) => {
    if (movie.genre && movie.genre.length > 0) {
      movie.genre.forEach((genre) => {
        if (!genrePreferences[genre]) {
          genrePreferences[genre] = { count: 0, totalRating: 0 }
        }
        genrePreferences[genre].count += 1
        genrePreferences[genre].totalRating += movie.userRating
      })
    }
  })

  // Calculate average rating per genre
  const genreScores = {}
  Object.entries(genrePreferences).forEach(([genre, data]) => {
    genreScores[genre] = data.totalRating / data.count
  })

  return genreScores
}
