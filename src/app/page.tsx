import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { isSupabaseConfigured, isTmdbConfigured } from "@/lib/env";
import { getInitialWatchlistData } from "@/lib/movies-server";
import { SetupNotice } from "@/components/watchlist/SetupNotice";
import { WatchlistDashboard } from "@/components/watchlist/WatchlistDashboard";
import { WatchlistSkeleton } from "@/components/watchlist/WatchlistSkeleton";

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
    <Suspense fallback={<WatchlistSkeleton />}>
      <DashboardLoader />
    </Suspense>
  );
}
