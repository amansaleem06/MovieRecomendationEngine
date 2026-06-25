# 🎬 Movie Recommendation System

A full-featured movie recommendation application with user authentication, personalized recommendations, and a beautiful UI.

## ✨ Features

- 🔐 **User Authentication** - Secure sign up and login
- 👤 **Personal Accounts** - Each user has their own data
- 🎬 **100+ Real Movies** - With posters from TMDB
- ⭐ **Rate Movies** - Save ratings to your account (1-5 stars)
- 🎯 **Personalized Recommendations** - AI-powered suggestions based on your taste
- 🔍 **Search & Filter** - By title and 19 genres
- 📊 **User Profile** - View your rating history
- 🌙 **Dark/Light Mode** - Toggle themes
- 💾 **Persistent Data** - Your ratings saved in Neo4j graph database

## 🚀 Quick Start

### 1. Install Dependencies
```bash
pnpm install
```

### 2. Set Up Neo4j Database

Create a free Neo4j Aura cloud database at https://neo4j.com/cloud/aura/

Copy `.env.example` to `.env.local` and fill in your values:
```bash
cp .env.example .env.local
```

Required in `.env.local`:
```env
NEO4J_URI=neo4j+s://xxxxx.databases.neo4j.io
NEO4J_USER=neo4j
NEO4J_PASSWORD=your_password
TMDB_API_KEY=your_tmdb_key
AUTH_SECRET=generate_with_openssl_rand_base64_32
```

### 3. Initialize Database
```bash
npm run setup-db
```

### 4. Import Movies
```bash
npm run import-movies
```

### 5. Start the App
```bash
pnpm dev
```

Visit http://localhost:3000 and create your account!


## 🛠️ Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Authentication**: NextAuth.js v5
- **Database**: Neo4j (Graph Database)
- **UI**: React 19, Tailwind CSS, shadcn/ui
- **API**: TMDB (The Movie Database)

## 📸 Screenshots

### Home Page
Browse 100+ movies with real posters and ratings

### Recommendations Page
Get personalized movie suggestions based on your ratings

### Profile Page
View your rating history and statistics

## 🎯 How It Works

### 1. Sign Up
Create your account with email and password

### 2. Rate Movies
Click stars on any movie to rate it (saved to your account)

### 3. Get Recommendations
Algorithm analyzes your ratings and suggests movies you'll love

### 4. Discover
- **Content-Based**: Movies similar to ones you rated highly
- **Collaborative Filtering**: What users with similar taste enjoyed
- **Hybrid**: Combines both approaches for best results

## 🗄️ Database Schema

```cypher
// Users
(:User {id, email, password, name, createdAt})

// Movies  
(:Movie {id, title, releaseYear, imageUrl, synopsis, voteAverage})

// Genres
(:Genre {name})

// Relationships
(User)-[:RATED {rating, timestamp}]->(Movie)
(Movie)-[:IN_GENRE]->(Genre)
```

## 🔐 Security

- ✅ **Password Hashing** - bcrypt with salt rounds
- ✅ **JWT Sessions** - Signed and encrypted tokens
- ✅ **Protected API** - Authentication required for ratings
- ✅ **Route Protection** - Middleware guards protected pages
- ✅ **CSRF Protection** - Built into NextAuth

## 📦 Commands

```bash
# Development
pnpm dev              # Start dev server
pnpm build            # Build for production
pnpm start            # Start production server

# Database
pnpm setup-db         # Initialize Neo4j database
pnpm import-movies    # Import 100 movies from TMDB
pnpm update-posters   # Update movie posters
pnpm remove-samples   # Remove sample movies

# Data Management
pnpm import-data      # Import MovieLens dataset (optional)
```

## 🚀 Deployment

### Environment Variables
```env
# Neo4j
NEO4J_URI=your_neo4j_uri
NEO4J_USER=neo4j
NEO4J_PASSWORD=your_password

# TMDB
TMDB_API_KEY=your_tmdb_key

# NextAuth (Production)
NEXTAUTH_URL=https://yourdomain.com
AUTH_SECRET=your_secret_key
```

### Production Checklist
- [ ] Generate new `AUTH_SECRET` (`openssl rand -base64 32`)
- [ ] Set `NEXTAUTH_URL` to production domain
- [ ] Enable HTTPS (required)
- [ ] Configure Neo4j for production
- [ ] Test authentication flow


## 🎓 Academic Context

This project demonstrates:
- Graph database design and implementation
- Machine learning recommendation algorithms
- Modern web development practices
- User authentication and security
- API integration (TMDB)



## 🎉 Acknowledgments

- **TMDB** - Movie data and posters
- **Neo4j** - Graph database
- **NextAuth.js** - Authentication
- **shadcn/ui** - UI components

