import { NextRequest, NextResponse } from "next/server";
import { isSupabaseConfigured, isTmdbConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { searchTmdbMovies } from "@/lib/tmdb";

export async function GET(request: NextRequest) {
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

  const query = request.nextUrl.searchParams.get("q") ?? "";
  if (!query.trim()) {
    return NextResponse.json({ results: [] });
  }

  try {
    const results = await searchTmdbMovies(query);
    return NextResponse.json({ results });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to search TMDB";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
