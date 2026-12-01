import "server-only";
import { createClient } from "@/lib/supabase/server";
import { fetchUserMovies } from "@/lib/movies-db";
import type { Movie } from "@/types/movie";

export interface InitialWatchlistData {
  user: { id: string; email: string | null } | null;
  movies: Movie[];
  error: string | null;
}

export async function getInitialWatchlistData(): Promise<InitialWatchlistData> {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      user: null,
      movies: [],
      error: authError?.message ?? null,
    };
  }

  try {
    const movies = await fetchUserMovies(supabase);
    return {
      user: { id: user.id, email: user.email ?? null },
      movies,
      error: null,
    };
  } catch (err) {
    return {
      user: { id: user.id, email: user.email ?? null },
      movies: [],
      error:
        err instanceof Error
          ? err.message
          : "Could not load movies from Supabase.",
    };
  }
}
