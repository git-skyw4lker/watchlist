import "server-only";
import type { TmdbMovieDetails, TmdbSearchResult } from "@/types/movie";

const TMDB_BASE_URL = "https://api.themoviedb.org/3";

function getTmdbAuth(): { headers: HeadersInit; apiKeyParam: string } {
  const token = process.env.TMDB_READ_ACCESS_TOKEN?.trim();
  const apiKey = process.env.TMDB_API_KEY?.trim();

  if (token) {
    return {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
      apiKeyParam: "",
    };
  }

  if (apiKey) {
    return {
      headers: {
        Accept: "application/json",
      },
      apiKeyParam: `&api_key=${encodeURIComponent(apiKey)}`,
    };
  }

  throw new Error(
    "TMDB credentials are not configured. Set TMDB_READ_ACCESS_TOKEN or TMDB_API_KEY in .env.local."
  );
}

interface RawTmdbSearchItem {
  id: number;
  title?: string;
  original_title?: string;
  release_date?: string;
  poster_path?: string | null;
  overview?: string;
  vote_average?: number;
  genre_ids?: number[];
}

interface RawTmdbMovieDetails {
  id: number;
  imdb_id?: string | null;
  title?: string;
  original_title?: string;
  release_date?: string;
  poster_path?: string | null;
  overview?: string;
  tagline?: string;
  runtime?: number | null;
  vote_average?: number;
  genres?: { id: number; name: string }[];
  external_ids?: {
    imdb_id?: string | null;
  };
  credits?: {
    crew?: {
      job?: string;
      name?: string;
    }[];
  };
}

export async function searchTmdbMovies(
  query: string,
  page = 1
): Promise<TmdbSearchResult[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const { headers, apiKeyParam } = getTmdbAuth();
  const url = `${TMDB_BASE_URL}/search/movie?query=${encodeURIComponent(
    trimmed
  )}&include_adult=false&language=en-US&page=${page}${apiKeyParam}`;

  const res = await fetch(url, {
    headers,
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(
      `TMDB search failed (${res.status}): ${text || res.statusText}`
    );
  }

  const data = (await res.json()) as { results?: RawTmdbSearchItem[] };
  const results = data.results ?? [];

  return results.map((item) => ({
    tmdb_id: item.id,
    title: item.title || item.original_title || "Untitled",
    original_title: item.original_title || null,
    release_date: item.release_date || null,
    poster_path: item.poster_path || null,
    overview: item.overview || null,
    tmdb_rating:
      typeof item.vote_average === "number" && item.vote_average > 0
        ? Math.round(item.vote_average * 10) / 10
        : null,
    genre_ids: Array.isArray(item.genre_ids) ? item.genre_ids : [],
  }));
}

async function fetchImdbRatingFromOmdb(
  imdbId: string | null
): Promise<number | null> {
  const omdbKey = process.env.OMDB_API_KEY?.trim();
  if (!omdbKey || !imdbId) return null;

  try {
    const url = `https://www.omdbapi.com/?i=${encodeURIComponent(
      imdbId
    )}&apikey=${encodeURIComponent(omdbKey)}`;
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      Response?: string;
      imdbRating?: string;
    };
    if (data.Response !== "True" || !data.imdbRating) return null;
    const parsed = Number.parseFloat(data.imdbRating);
    if (Number.isNaN(parsed) || parsed <= 0 || parsed > 10) return null;
    return Math.round(parsed * 10) / 10;
  } catch {
    return null;
  }
}

export async function getTmdbMovieDetails(
  tmdbId: number
): Promise<TmdbMovieDetails> {
  const { headers, apiKeyParam } = getTmdbAuth();
  const url = `${TMDB_BASE_URL}/movie/${tmdbId}?append_to_response=credits,external_ids&language=en-US${apiKeyParam}`;

  const res = await fetch(url, {
    headers,
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(
      `TMDB movie fetch failed (${res.status}): ${text || res.statusText}`
    );
  }

  const data = (await res.json()) as RawTmdbMovieDetails;
  const directors = (data.credits?.crew ?? [])
    .filter((person) => person.job === "Director" && person.name)
    .map((person) => person.name as string);

  const uniqueDirectors = Array.from(new Set(directors));
  const imdbId = data.imdb_id || data.external_ids?.imdb_id || null;
  const imdbRating = await fetchImdbRatingFromOmdb(imdbId);

  return {
    tmdb_id: data.id,
    imdb_id: imdbId,
    title: data.title || data.original_title || "Untitled",
    original_title: data.original_title || null,
    release_date: data.release_date || null,
    poster_path: data.poster_path || null,
    overview: data.overview || null,
    tagline: data.tagline || null,
    genres: Array.isArray(data.genres) ? data.genres : [],
    director: uniqueDirectors.length > 0 ? uniqueDirectors.join(", ") : null,
    runtime:
      typeof data.runtime === "number" && data.runtime > 0
        ? data.runtime
        : null,
    tmdb_rating:
      typeof data.vote_average === "number" && data.vote_average > 0
        ? Math.round(data.vote_average * 10) / 10
        : null,
    imdb_rating: imdbRating,
  };
}
