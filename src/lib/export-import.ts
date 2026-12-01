import { getImdbMovieUrl, getReleaseYear, getTmdbMovieUrl } from "@/lib/utils";
import type { Genre, Movie } from "@/types/movie";

export function exportMoviesToJson(movies: Movie[]): void {
  const blob = new Blob([JSON.stringify(movies, null, 2)], {
    type: "application/json",
  });
  triggerDownload(
    blob,
    `my-watchlist-${new Date().toISOString().slice(0, 10)}.json`
  );
}

function escapeCsvCell(value: string | number | boolean | null | undefined): string {
  const str = value === null || value === undefined ? "" : String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportMoviesToCsv(movies: Movie[]): void {
  const headers = [
    "Priority",
    "Title",
    "Original Title",
    "Year",
    "Release Date",
    "Director",
    "Genres",
    "TMDB Rating",
    "IMDb Rating",
    "Watched",
    "Date Added",
    "Date Watched",
    "TMDB ID",
    "IMDb ID",
    "TMDB URL",
    "IMDb URL",
    "Overview",
  ];

  const rows = movies.map((movie, idx) => [
    idx + 1,
    movie.title,
    movie.original_title,
    getReleaseYear(movie.release_date),
    movie.release_date,
    movie.director,
    movie.genres.map((g) => g.name).join("; "),
    movie.tmdb_rating,
    movie.imdb_rating,
    movie.watched ? "Yes" : "No",
    movie.date_added,
    movie.date_watched,
    movie.tmdb_id,
    movie.imdb_id,
    getTmdbMovieUrl(movie.tmdb_id),
    getImdbMovieUrl(movie.imdb_id),
    movie.overview,
  ]);

  const csvContent = [
    headers.map(escapeCsvCell).join(","),
    ...rows.map((row) => row.map(escapeCsvCell).join(",")),
  ].join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  triggerDownload(
    blob,
    `my-watchlist-${new Date().toISOString().slice(0, 10)}.csv`
  );
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export interface ImportedMovieCandidate {
  tmdb_id: number;
  imdb_id?: string | null;
  title: string;
  original_title?: string | null;
  release_date?: string | null;
  poster_path?: string | null;
  overview?: string | null;
  genres?: Genre[];
  director?: string | null;
  runtime?: number | null;
  tmdb_rating?: number | null;
  imdb_rating?: number | null;
  watched?: boolean;
  date_added?: string | null;
  date_watched?: string | null;
}

export function parseImportedWatchlistJson(
  rawText: string
): ImportedMovieCandidate[] {
  const parsed: unknown = JSON.parse(rawText);
  if (!Array.isArray(parsed)) {
    throw new Error("JSON file must contain an array of movies.");
  }

  const valid: ImportedMovieCandidate[] = [];
  for (const entry of parsed) {
    if (!entry || typeof entry !== "object") continue;
    const item = entry as Record<string, unknown>;
    const tmdbId = Number(item.tmdb_id);
    const title = typeof item.title === "string" ? item.title.trim() : "";

    if (!Number.isInteger(tmdbId) || tmdbId <= 0 || !title) {
      continue;
    }

    valid.push({
      tmdb_id: tmdbId,
      imdb_id: typeof item.imdb_id === "string" ? item.imdb_id : null,
      title,
      original_title:
        typeof item.original_title === "string" ? item.original_title : null,
      release_date:
        typeof item.release_date === "string" ? item.release_date : null,
      poster_path:
        typeof item.poster_path === "string" ? item.poster_path : null,
      overview: typeof item.overview === "string" ? item.overview : null,
      genres: Array.isArray(item.genres)
        ? (item.genres as Genre[])
        : undefined,
      director: typeof item.director === "string" ? item.director : null,
      runtime: typeof item.runtime === "number" ? item.runtime : null,
      tmdb_rating:
        typeof item.tmdb_rating === "number" ? item.tmdb_rating : null,
      imdb_rating:
        typeof item.imdb_rating === "number" ? item.imdb_rating : null,
      watched: Boolean(item.watched),
      date_added: typeof item.date_added === "string" ? item.date_added : null,
      date_watched:
        typeof item.date_watched === "string" ? item.date_watched : null,
    });
  }

  if (valid.length === 0) {
    throw new Error(
      "No valid movie records found. Each entry needs at least tmdb_id and title."
    );
  }

  return valid;
}
