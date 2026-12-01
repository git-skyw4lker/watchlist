import type { SupabaseClient } from "@supabase/supabase-js";
import { normalizeGenres } from "@/lib/utils";
import type { Movie, NewMoviePayload } from "@/types/movie";

export function mapMovieRow(row: Record<string, unknown>): Movie {
  return {
    id: String(row.id),
    user_id: String(row.user_id),
    tmdb_id: Number(row.tmdb_id),
    imdb_id: row.imdb_id ? String(row.imdb_id) : null,
    title: String(row.title),
    original_title: row.original_title ? String(row.original_title) : null,
    release_date: row.release_date ? String(row.release_date) : null,
    poster_path: row.poster_path ? String(row.poster_path) : null,
    overview: row.overview ? String(row.overview) : null,
    genres: normalizeGenres(row.genres),
    director: row.director ? String(row.director) : null,
    runtime:
      row.runtime !== null && row.runtime !== undefined
        ? Number(row.runtime)
        : null,
    tmdb_rating:
      row.tmdb_rating !== null && row.tmdb_rating !== undefined
        ? Number(row.tmdb_rating)
        : null,
    imdb_rating:
      row.imdb_rating !== null && row.imdb_rating !== undefined
        ? Number(row.imdb_rating)
        : null,
    sort_order: Number(row.sort_order ?? 0),
    watched: Boolean(row.watched),
    date_added: String(row.date_added ?? row.created_at),
    date_watched: row.date_watched ? String(row.date_watched) : null,
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  };
}

export async function fetchUserMovies(
  supabase: SupabaseClient
): Promise<Movie[]> {
  const { data, error } = await supabase
    .from("movies")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("date_added", { ascending: true });

  if (error) {
    throw new Error(error.message || "Failed to load watchlist from Supabase.");
  }

  return (data ?? []).map((row) => mapMovieRow(row as Record<string, unknown>));
}

export async function addMovieToDb(
  supabase: SupabaseClient,
  userId: string,
  payload: NewMoviePayload,
  sortOrder: number
): Promise<Movie> {
  const { data, error } = await supabase
    .from("movies")
    .insert({
      user_id: userId,
      tmdb_id: payload.tmdb_id,
      imdb_id: payload.imdb_id,
      title: payload.title,
      original_title: payload.original_title,
      release_date: payload.release_date,
      poster_path: payload.poster_path,
      overview: payload.overview,
      genres: payload.genres,
      director: payload.director,
      runtime: payload.runtime,
      tmdb_rating: payload.tmdb_rating,
      imdb_rating: payload.imdb_rating,
      sort_order: sortOrder,
      watched: false,
      date_added: new Date().toISOString(),
      date_watched: null,
    })
    .select("*")
    .single();

  if (error) {
    if (error.code === "23505") {
      throw new Error("This movie is already in your watchlist.");
    }
    throw new Error(error.message || "Failed to add movie to watchlist.");
  }

  return mapMovieRow(data as Record<string, unknown>);
}

export async function updateMovieDetailsInDb(
  supabase: SupabaseClient,
  movieId: string,
  updates: Partial<
    Pick<
      Movie,
      | "imdb_id"
      | "imdb_rating"
      | "tmdb_rating"
      | "director"
      | "overview"
      | "runtime"
      | "genres"
    >
  >
): Promise<Movie> {
  const { data, error } = await supabase
    .from("movies")
    .update(updates)
    .eq("id", movieId)
    .select("*")
    .single();

  if (error) {
    throw new Error(error.message || "Failed to update movie details.");
  }

  return mapMovieRow(data as Record<string, unknown>);
}

export async function updateMoviesOrderInDb(
  supabase: SupabaseClient,
  orderedIds: string[]
): Promise<void> {
  if (orderedIds.length === 0) return;

  const { error: rpcError } = await supabase.rpc("reorder_movies", {
    ordered_ids: orderedIds,
  });

  if (!rpcError) return;

  // Fallback in case the RPC was not created yet
  const updates = orderedIds.map((id, index) =>
    supabase.from("movies").update({ sort_order: index }).eq("id", id)
  );
  const results = await Promise.all(updates);
  const failed = results.find((res) => res.error);
  if (failed?.error) {
    throw new Error(failed.error.message || "Failed to save movie order.");
  }
}

export async function setMovieWatchedInDb(
  supabase: SupabaseClient,
  movieId: string,
  watched: boolean,
  customDateWatched?: string | null
): Promise<Movie> {
  const dateWatched = watched
    ? customDateWatched ?? new Date().toISOString()
    : null;

  const { data, error } = await supabase
    .from("movies")
    .update({
      watched,
      date_watched: dateWatched,
    })
    .eq("id", movieId)
    .select("*")
    .single();

  if (error) {
    throw new Error(error.message || "Failed to update watched status.");
  }

  return mapMovieRow(data as Record<string, unknown>);
}

export async function deleteMovieInDb(
  supabase: SupabaseClient,
  movieId: string
): Promise<void> {
  const { error } = await supabase.from("movies").delete().eq("id", movieId);
  if (error) {
    throw new Error(error.message || "Failed to remove movie.");
  }
}

export async function importMoviesToDb(
  supabase: SupabaseClient,
  userId: string,
  rows: Array<{
    tmdb_id: number;
    imdb_id?: string | null;
    title: string;
    original_title?: string | null;
    release_date?: string | null;
    poster_path?: string | null;
    overview?: string | null;
    genres?: unknown;
    director?: string | null;
    runtime?: number | null;
    tmdb_rating?: number | null;
    imdb_rating?: number | null;
    watched?: boolean;
    date_added?: string | null;
    date_watched?: string | null;
  }>,
  startingSortOrder: number
): Promise<Movie[]> {
  if (rows.length === 0) return [];

  const payload = rows.map((item, idx) => ({
    user_id: userId,
    tmdb_id: item.tmdb_id,
    imdb_id: item.imdb_id ?? null,
    title: item.title,
    original_title: item.original_title ?? null,
    release_date: item.release_date ?? null,
    poster_path: item.poster_path ?? null,
    overview: item.overview ?? null,
    genres: normalizeGenres(item.genres),
    director: item.director ?? null,
    runtime: item.runtime ?? null,
    tmdb_rating: item.tmdb_rating ?? null,
    imdb_rating: item.imdb_rating ?? null,
    sort_order: startingSortOrder + idx,
    watched: Boolean(item.watched),
    date_added: item.date_added || new Date().toISOString(),
    date_watched: item.watched
      ? item.date_watched || new Date().toISOString()
      : null,
  }));

  const { data, error } = await supabase
    .from("movies")
    .upsert(payload, {
      onConflict: "user_id,tmdb_id",
      ignoreDuplicates: true,
    })
    .select("*");

  if (error) {
    throw new Error(error.message || "Failed to import movies.");
  }

  return (data ?? []).map((row) => mapMovieRow(row as Record<string, unknown>));
}
