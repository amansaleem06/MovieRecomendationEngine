// Fallback movie data used when no database or API is available
export const movies = [
  {
    id: 278,
    title: "The Shawshank Redemption",
    releaseYear: 1994,
    imageUrl: "https://image.tmdb.org/t/p/w500/q6y0Go1tsGEsmtFryDOJo3dEmqu.jpg",
    synopsis:
      "Framed in the 1940s for the double murder of his wife and her lover, upstanding banker Andy Dufresne begins a new life at the Shawshank prison, where he puts his accounting skills to work for an amoral warden.",
    genre: ["Drama", "Crime"],
    voteAverage: 8.7,
  },
  {
    id: 238,
    title: "The Godfather",
    releaseYear: 1972,
    imageUrl: "https://image.tmdb.org/t/p/w500/3bhkrj58Vtu7enYsLe1rhdYiuoA.jpg",
    synopsis:
      "Spanning the years 1945 to 1955, a chronicle of the fictional Italian-American Corleone crime family. When organized crime family patriarch, Vito Corleone barely survives an attempt on his life, his youngest son, Michael steps in to take care of the would-be killers.",
    genre: ["Drama", "Crime"],
    voteAverage: 8.7,
  },
  {
    id: 424,
    title: "Schindler's List",
    releaseYear: 1993,
    imageUrl: "https://image.tmdb.org/t/p/w500/sF1U4EUQS8YHUYjNl3pMGNIQyr0.jpg",
    synopsis:
      "The true story of how businessman Oskar Schindler saved over a thousand Jewish lives from the Nazis while they worked as slaves in his factory during World War II.",
    genre: ["Drama", "History", "War"],
    voteAverage: 8.6,
  },
  {
    id: 240,
    title: "The Godfather Part II",
    releaseYear: 1974,
    imageUrl: "https://image.tmdb.org/t/p/w500/hek3koDUyRQk7FIhPXsa6mT2Zc3.jpg",
    synopsis:
      "In the continuing saga of the Corleone crime family, a young Vito Corleone grows up in Sicily and in 1910s New York. In the 1950s, Michael Corleone attempts to expand the family business into Las Vegas, Hollywood and Cuba.",
    genre: ["Drama", "Crime"],
    voteAverage: 8.6,
  },
  {
    id: 389,
    title: "12 Angry Men",
    releaseYear: 1957,
    imageUrl: "https://image.tmdb.org/t/p/w500/ppd84D2i9W8jXmsyInGyihiSyqz.jpg",
    synopsis:
      "The defense and the prosecution have rested and the jury is filing into the jury room to decide if a young Spanish-American is guilty or innocent of murdering his father.",
    genre: ["Drama"],
    voteAverage: 8.5,
  },
  {
    id: 129,
    title: "Spirited Away",
    releaseYear: 2001,
    imageUrl: "https://image.tmdb.org/t/p/w500/39wmItIWsg5sZMyRUHLkWBcuVCM.jpg",
    synopsis:
      "A young girl, Chihiro, becomes trapped in a strange new world of spirits. When her parents undergo a mysterious transformation, she must call upon the courage she never knew she had to free her family.",
    genre: ["Animation", "Family", "Fantasy"],
    voteAverage: 8.5,
  },
  {
    id: 19404,
    title: "Dilwale Dulhania Le Jayenge",
    releaseYear: 1995,
    imageUrl: "https://image.tmdb.org/t/p/w500/lfRkUr7DYdHldAqi3PwdQGBRBPM.jpg",
    synopsis:
      "Raj is a rich, carefree, happy-go-lucky second generation NRI. Simran is the daughter of Chaudhary Baldev Singh, who in spite of being an NRI is very strict about adherence to Indian values.",
    genre: ["Comedy", "Drama", "Romance"],
    voteAverage: 8.5,
  },
  {
    id: 155,
    title: "The Dark Knight",
    releaseYear: 2008,
    imageUrl: "https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg",
    synopsis:
      "Batman raises the stakes in his war on crime. With the help of Lt. Jim Gordon and District Attorney Harvey Dent, Batman sets out to dismantle the remaining criminal organizations that plague the streets.",
    genre: ["Drama", "Action", "Crime", "Thriller"],
    voteAverage: 8.5,
  },
  {
    id: 496243,
    title: "Parasite",
    releaseYear: 2019,
    imageUrl: "https://image.tmdb.org/t/p/w500/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg",
    synopsis:
      "All unemployed, Ki-taek's family takes peculiar interest in the wealthy and glamorous Parks for their livelihood until they get entangled in an unexpected incident.",
    genre: ["Comedy", "Thriller", "Drama"],
    voteAverage: 8.5,
  },
  {
    id: 372058,
    title: "Your Name",
    releaseYear: 2016,
    imageUrl: "https://image.tmdb.org/t/p/w500/q719jXXEzOoYaps6babgKnONONX.jpg",
    synopsis:
      "High schoolers Mitsuha and Taki are complete strangers living separate lives. But one night, they suddenly switch places. Mitsuha wakes up in Taki's body, and he in hers.",
    genre: ["Romance", "Animation", "Drama"],
    voteAverage: 8.4,
  },
]

// No-op in the client fallback — real ratings go through the API
export function rateMovie(movieId, rating) {
  return { movieId, rating }
}
