import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { isSupabaseConfigured, isTmdbConfigured } from "@/lib/env";
import { getInitialWatchlistData } from "@/lib/movies-server";
import { SetupNotice } from "@/components/watchlist/SetupNotice";
import { WatchlistDashboard } from "@/components/watchlist/WatchlistDashboard";

async function DashboardLoader() {
  if (!isSupabaseConfigured()) {
    return (
      <SetupNotice
        supabaseConfigured={false}
        tmdbConfigured={isTmdbConfigured()}
      />
    );
  }

  await connection();

  const { user, movies, error } = await getInitialWatchlistData();

  if (!user) {
    redirect("/login");
  }

  return (
    <WatchlistDashboard
      userId={user.id}
      userEmail={user.email}
      initialMovies={movies}
      initialError={error}
    />
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex flex-col items-center justify-center gap-3">
          <div className="h-8 w-8 rounded-full border-2 border-amber-400 border-t-transparent animate-spin" />
          <p className="text-xs tracking-wide uppercase opacity-60">
            Loading LightPix Watchlist...
          </p>
        </div>
      }
    >
      <DashboardLoader />
    </Suspense>
  );
}
