"use client"

import { useState } from "react"
import Image from "next/image"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { rateMovie } from "@/lib/data"
import { StarRating } from "@/components/star-rating"
import { Film } from "lucide-react"

export function MovieCard({ movie, showRating = true, onRatingChange }) {
  const [currentRating, setCurrentRating] = useState(movie.rating)
  const [imageError, setImageError] = useState(false)

  const handleRatingChange = (rating) => {
    setCurrentRating(rating)
    rateMovie(movie.id, rating)
    if (onRatingChange) {
      onRatingChange(movie.id, rating)
    }
  }

  return (
    <Card className="overflow-hidden h-full flex flex-col">
      <div className="relative aspect-[2/3] overflow-hidden">
        {movie.imageUrl && !imageError ? (
          <Image
            src={movie.imageUrl}
            alt={movie.title}
            fill
            className="object-cover transition-transform duration-300 hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            unoptimized={movie.imageUrl.startsWith("https://image.tmdb.org")}
          />
        ) : (
          <div className="w-full h-full bg-muted flex items-center justify-center">
            <Film className="w-16 h-16 text-muted-foreground" />
          </div>
        )}
      </div>
      <CardHeader className="p-4 pb-0">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="font-bold text-lg line-clamp-1">{movie.title}</h3>
            <p className="text-sm text-muted-foreground">{movie.releaseYear}</p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-4 pt-2 flex-grow">
        <div className="flex flex-wrap gap-1 mb-2">
          {movie.genre.map((genre) => (
            <Badge key={genre} variant="outline" className="text-xs">
              {genre}
            </Badge>
          ))}
        </div>
        <p className="text-sm text-muted-foreground line-clamp-3">{movie.synopsis}</p>
      </CardContent>
      {showRating && (
        <CardFooter className="p-4 pt-0">
          <StarRating rating={currentRating} onRatingChange={handleRatingChange} />
        </CardFooter>
      )}
    </Card>
  )
}
