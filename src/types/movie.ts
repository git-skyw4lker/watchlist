export interface Genre {
  id: number;
  name: string;
}

export interface Movie {
  id: string;
  user_id: string;
  tmdb_id: number;
  imdb_id: string | null;
  title: string;
  original_title: string | null;
  release_date: string | null;
  poster_path: string | null;
  overview: string | null;
  genres: Genre[];
  director: string | null;
  runtime: number | null;
  tmdb_rating: number | null;
  imdb_rating: number | null;
  sort_order: number;
  watched: boolean;
  date_added: string;
  date_watched: string | null;
  created_at: string;
  updated_at: string;
}

export interface NewMoviePayload {
  tmdb_id: number;
  imdb_id: string | null;
  title: string;
  original_title: string | null;
  release_date: string | null;
  poster_path: string | null;
  overview: string | null;
  genres: Genre[];
  director: string | null;
  runtime: number | null;
  tmdb_rating: number | null;
  imdb_rating: number | null;
}

export interface TmdbSearchResult {
  tmdb_id: number;
  title: string;
  original_title: string | null;
  release_date: string | null;
  poster_path: string | null;
  overview: string | null;
  tmdb_rating: number | null;
  genre_ids: number[];
}

export interface TmdbMovieDetails extends NewMoviePayload {
  tagline: string | null;
}

export type WatchlistTab = "to_watch" | "watched" | "all";
export type ViewMode = "grid" | "list";
export type SortMode =
  | "custom"
  | "release_desc"
  | "release_asc"
  | "tmdb_desc"
  | "imdb_desc"
  | "added_desc";

export interface ToastItem {
  id: string;
  message: string;
  type: "success" | "error" | "info";
  actionLabel?: string;
  onAction?: () => void;
}
