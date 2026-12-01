import { NextRequest, NextResponse } from "next/server";
import { isSupabaseConfigured, isTmdbConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { getTmdbMovieDetails } from "@/lib/tmdb";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isTmdbConfigured()) {
    return NextResponse.json(
      {
        error:
          "TMDB API credentials are missing. Add TMDB_READ_ACCESS_TOKEN or TMDB_API_KEY to .env.local.",
      },
      { status: 503 }
    );
  }

  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  const { id } = await context.params;
  const tmdbId = Number.parseInt(id, 10);
  if (Number.isNaN(tmdbId) || tmdbId <= 0) {
    return NextResponse.json({ error: "Invalid TMDB movie ID" }, { status: 400 });
  }

  try {
    const movie = await getTmdbMovieDetails(tmdbId);
    return NextResponse.json({ movie });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch movie details";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
