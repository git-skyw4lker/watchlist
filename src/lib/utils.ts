import type { Genre } from "@/types/movie";

export function getTmdbPosterUrl(
  posterPath: string | null | undefined,
  size: "w185" | "w342" | "w500" | "w780" = "w500"
): string | null {
  if (!posterPath) return null;
  const cleanPath = posterPath.startsWith("/") ? posterPath : `/${posterPath}`;
  return `https://image.tmdb.org/t/p/${size}${cleanPath}`;
}

export function getReleaseYear(releaseDate: string | null | undefined): string {
  if (!releaseDate) return "TBA";
  const match = releaseDate.match(/^(\d{4})/);
  return match ? match[1] : "TBA";
}

export function getReleaseYearNumber(
  releaseDate: string | null | undefined
): number | null {
  if (!releaseDate) return null;
  const match = releaseDate.match(/^(\d{4})/);
  return match ? Number(match[1]) : null;
}

export function getDecade(releaseDate: string | null | undefined): string | null {
  const year = getReleaseYearNumber(releaseDate);
  if (!year) return null;
  const decadeStart = Math.floor(year / 10) * 10;
  return `${decadeStart}s`;
}

export function formatDisplayDate(isoDate: string | null | undefined): string {
  if (!isoDate) return "";
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function formatRuntime(minutes: number | null | undefined): string | null {
  if (!minutes || minutes <= 0) return null;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

export function formatRating(rating: number | null | undefined): string | null {
  if (rating === null || rating === undefined || Number.isNaN(Number(rating))) {
    return null;
  }
  const num = Number(rating);
  if (num <= 0) return null;
  return num.toFixed(1);
}

export function getTmdbMovieUrl(tmdbId: number): string {
  return `https://www.themoviedb.org/movie/${tmdbId}`;
}

export function getImdbMovieUrl(imdbId: string | null | undefined): string | null {
  if (!imdbId) return null;
  return `https://www.imdb.com/title/${imdbId}/`;
}

export function normalizeGenres(genres: unknown): Genre[] {
  if (!Array.isArray(genres)) return [];
  return genres
    .filter(
      (g): g is { id: number; name: string } =>
        Boolean(g) &&
        typeof g === "object" &&
        typeof (g as Genre).name === "string"
    )
    .map((g, idx) => ({
      id: typeof g.id === "number" ? g.id : idx,
      name: g.name,
    }));
}
