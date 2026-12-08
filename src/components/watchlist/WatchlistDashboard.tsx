"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { useRouter } from "next/navigation";
import { arrayMove } from "@dnd-kit/sortable";
import { AlertCircle, Clapperboard, Film, Plus, RefreshCw, SearchX, Sparkles } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  addMovieToDb,
  deleteMovieInDb,
  fetchUserMovies,
  importMoviesToDb,
  setMovieWatchedInDb,
  updateMoviesOrderInDb,
} from "@/lib/movies-db";
import {
  exportMoviesToCsv,
  exportMoviesToJson,
  parseImportedWatchlistJson,
} from "@/lib/export-import";
import { getDecade, getReleaseYearNumber } from "@/lib/utils";
import { HeaderBar } from "@/components/watchlist/HeaderBar";
import { FilterToolbar } from "@/components/watchlist/FilterToolbar";
import { SortableMovieGrid } from "@/components/watchlist/SortableMovieGrid";
import { AddMovieModal } from "@/components/watchlist/AddMovieModal";
import { MovieDetailsModal } from "@/components/watchlist/MovieDetailsModal";
import { ConfirmDeleteModal } from "@/components/watchlist/ConfirmDeleteModal";
import { ToastContainer } from "@/components/watchlist/ToastContainer";
import type {
  Movie,
  NewMoviePayload,
  SortMode,
  ToastItem,
  ViewMode,
  WatchlistTab,
} from "@/types/movie";

const PREF_EVENT = "watchlist:prefs";

function subscribeToPrefs(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(PREF_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(PREF_EVENT, callback);
  };
}

function readLocalPref(key: string, fallback: string): string {
  try {
    return localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}

function writeLocalPref(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
    window.dispatchEvent(new Event(PREF_EVENT));
  } catch {
    // Ignore storage access errors in restricted browsers
  }
}

function useStoredPref(key: string, fallback: string): string {
  return useSyncExternalStore(
    subscribeToPrefs,
    () => readLocalPref(key, fallback),
    () => fallback
  );
}

interface WatchlistDashboardProps {
  userId: string;
  userEmail: string | null;
  initialMovies: Movie[];
  initialError: string | null;
}

export function WatchlistDashboard({
  userId,
  userEmail,
  initialMovies,
  initialError,
}: WatchlistDashboardProps) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);

  const [movies, setMovies] = useState<Movie[]>(initialMovies);
  const [loadError, setLoadError] = useState<string | null>(initialError);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Navigation, search, filtering, sorting, and display preferences
  const [activeTab, setActiveTab] = useState<WatchlistTab>("to_watch");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("all");
  const [selectedDecade, setSelectedDecade] = useState("all");
  const [minRating, setMinRating] = useState("all");
  const [sortMode, setSortMode] = useState<SortMode>("custom");
  const rawViewMode = useStoredPref("watchlist:viewMode", "grid");
  const viewMode: ViewMode = rawViewMode === "list" ? "list" : "grid";
  const showPriorityNumbers =
    useStoredPref("watchlist:showPriority", "true") === "true";
  const strikethroughWatched =
    useStoredPref("watchlist:strikethrough", "false") === "true";
  const rawTheme = useStoredPref("watchlist:theme", "dark");
  const theme: "dark" | "light" = rawTheme === "light" ? "light" : "dark";

  // Modals & notifications
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedMovieId, setSelectedMovieId] = useState<string | null>(null);
  const [moviePendingDelete, setMoviePendingDelete] = useState<Movie | null>(
    null
  );
  const [isDeleting, setIsDeleting] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  // Sync theme attribute on <html> element
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const pushToast = useCallback(
    (
      message: string,
      type: ToastItem["type"] = "success",
      options?: { actionLabel?: string; onAction?: () => void }
    ) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [
        ...prev,
        {
          id,
          message,
          type,
          actionLabel: options?.actionLabel,
          onAction: options?.onAction,
        },
      ]);

      setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 5200);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  function toggleTheme() {
    const nextTheme = theme === "dark" ? "light" : "dark";
    writeLocalPref("watchlist:theme", nextTheme);
  }

  function handleViewModeChange(mode: ViewMode) {
    writeLocalPref("watchlist:viewMode", mode);
  }

  function handleTogglePriorityNumbers() {
    writeLocalPref("watchlist:showPriority", String(!showPriorityNumbers));
  }

  function handleToggleStrikethroughWatched() {
    writeLocalPref("watchlist:strikethrough", String(!strikethroughWatched));
  }

  async function handleRefreshFromDb() {
    setIsRefreshing(true);
    setLoadError(null);
    try {
      const fresh = await fetchUserMovies(supabase);
      setMovies(fresh);
      pushToast("Watchlist synced with Supabase", "info");
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Failed to refresh watchlist.";
      setLoadError(msg);
      pushToast(msg, "error");
    } finally {
      setIsRefreshing(false);
    }
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  const existingTmdbIds = useMemo(
    () => new Set(movies.map((m) => m.tmdb_id)),
    [movies]
  );

  const counts = useMemo(() => {
    const watched = movies.filter((m) => m.watched).length;
    return {
      toWatch: movies.length - watched,
      watched,
      all: movies.length,
    };
  }, [movies]);

  const availableGenres = useMemo(() => {
    const set = new Set<string>();
    for (const m of movies) {
      for (const g of m.genres) {
        if (g.name) set.add(g.name);
      }
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [movies]);

  const availableDecades = useMemo(() => {
    const set = new Set<string>();
    for (const m of movies) {
      const decade = getDecade(m.release_date);
      if (decade) set.add(decade);
    }
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [movies]);

  const hasActiveFilters = Boolean(
    searchQuery.trim() ||
      selectedGenre !== "all" ||
      selectedDecade !== "all" ||
      minRating !== "all"
  );

  const filteredAndSortedMovies = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const minRatingNum = minRating === "all" ? null : Number(minRating);

    const filtered = movies.filter((movie) => {
      if (activeTab === "to_watch" && movie.watched) return false;
      if (activeTab === "watched" && !movie.watched) return false;

      if (query) {
        const haystacks = [
          movie.title,
          movie.original_title ?? "",
          movie.director ?? "",
          movie.genres.map((g) => g.name).join(" "),
        ]
          .join(" ")
          .toLowerCase();
        if (!haystacks.includes(query)) return false;
      }

      if (
        selectedGenre !== "all" &&
        !movie.genres.some((g) => g.name === selectedGenre)
      ) {
        return false;
      }

      if (
        selectedDecade !== "all" &&
        getDecade(movie.release_date) !== selectedDecade
      ) {
        return false;
      }

      if (
        minRatingNum !== null &&
        (movie.tmdb_rating === null || movie.tmdb_rating < minRatingNum)
      ) {
        return false;
      }

      return true;
    });

    if (sortMode === "custom") {
      return [...filtered].sort((a, b) => a.sort_order - b.sort_order);
    }

    return [...filtered].sort((a, b) => {
      if (sortMode === "release_desc") {
        return (
          (getReleaseYearNumber(b.release_date) ?? 0) -
          (getReleaseYearNumber(a.release_date) ?? 0)
        );
      }
      if (sortMode === "release_asc") {
        return (
          (getReleaseYearNumber(a.release_date) ?? 9999) -
          (getReleaseYearNumber(b.release_date) ?? 9999)
        );
      }
      if (sortMode === "tmdb_desc") {
        return (b.tmdb_rating ?? 0) - (a.tmdb_rating ?? 0);
      }
      if (sortMode === "imdb_desc") {
        return (b.imdb_rating ?? 0) - (a.imdb_rating ?? 0);
      }
      if (sortMode === "added_desc") {
        return (
          new Date(b.date_added).getTime() - new Date(a.date_added).getTime()
        );
      }
      return a.sort_order - b.sort_order;
    });
  }, [
    movies,
    activeTab,
    searchQuery,
    selectedGenre,
    selectedDecade,
    minRating,
    sortMode,
  ]);

  // Drag-and-drop is active when in Custom Order and no subset search/filter is hiding items
  const dragEnabled = sortMode === "custom" && !hasActiveFilters;

  const selectedMovie = useMemo(
    () => movies.find((m) => m.id === selectedMovieId) ?? null,
    [movies, selectedMovieId]
  );

  async function persistNewOrder(reorderedMovies: Movie[], previousMovies: Movie[]) {
    const normalized = reorderedMovies.map((movie, index) => ({
      ...movie,
      sort_order: index,
    }));

    setMovies(normalized);
    setIsSaving(true);
    try {
      await updateMoviesOrderInDb(
        supabase,
        normalized.map((m) => m.id)
      );
    } catch (err) {
      setMovies(previousMovies);
      pushToast(
        err instanceof Error ? err.message : "Failed to save new movie order.",
        "error"
      );
    } finally {
      setIsSaving(false);
    }
  }

  function handleReorder(activeId: string, overId: string) {
    if (!dragEnabled) return;
    const oldIndex = movies.findIndex((m) => m.id === activeId);
    const newIndex = movies.findIndex((m) => m.id === overId);
    if (oldIndex === -1 || newIndex === -1 || oldIndex === newIndex) return;

    const reordered = arrayMove(movies, oldIndex, newIndex);
    void persistNewOrder(reordered, movies);
  }

  function handleMoveToTop(movieId: string) {
    const idx = movies.findIndex((m) => m.id === movieId);
    if (idx <= 0) return;
    const reordered = arrayMove(movies, idx, 0);
    void persistNewOrder(reordered, movies);
    pushToast("Moved to #1 in your queue", "info");
  }

  function handleMoveToBottom(movieId: string) {
    const idx = movies.findIndex((m) => m.id === movieId);
    if (idx === -1 || idx === movies.length - 1) return;
    const reordered = arrayMove(movies, idx, movies.length - 1);
    void persistNewOrder(reordered, movies);
    pushToast("Moved to bottom of your queue", "info");
  }

  async function handleAddMovie(payload: NewMoviePayload) {
    if (existingTmdbIds.has(payload.tmdb_id)) {
      pushToast(`"${payload.title}" is already in your watchlist.`, "info");
      return;
    }

    const nextSortOrder =
      movies.length > 0
        ? Math.max(...movies.map((m) => m.sort_order)) + 1
        : 0;

    setIsSaving(true);
    try {
      const inserted = await addMovieToDb(
        supabase,
        userId,
        payload,
        nextSortOrder
      );
      setMovies((prev) => [...prev, inserted]);
      pushToast(`Added "${inserted.title}" to your watchlist`, "success");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleToggleWatched(movie: Movie) {
    const nextWatched = !movie.watched;
    const previousMovies = movies;
    const optimisticDate = nextWatched ? new Date().toISOString() : null;

    setMovies((prev) =>
      prev.map((m) =>
        m.id === movie.id
          ? { ...m, watched: nextWatched, date_watched: optimisticDate }
          : m
      )
    );
    setIsSaving(true);

    try {
      const updated = await setMovieWatchedInDb(
        supabase,
        movie.id,
        nextWatched,
        optimisticDate
      );
      setMovies((prev) =>
        prev.map((m) => (m.id === movie.id ? updated : m))
      );

      if (nextWatched) {
        pushToast(`Marked "${movie.title}" as watched`, "success", {
          actionLabel: "Undo",
          onAction: () => {
            void handleUndoWatched(movie);
          },
        });
      } else {
        pushToast(`Moved "${movie.title}" back to To Watch`, "info");
      }
    } catch (err) {
      setMovies(previousMovies);
      pushToast(
        err instanceof Error
          ? err.message
          : "Failed to update watched status.",
        "error"
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleUndoWatched(originalMovie: Movie) {
    setMovies((prev) =>
      prev.map((m) =>
        m.id === originalMovie.id
          ? { ...m, watched: false, date_watched: null }
          : m
      )
    );
    setIsSaving(true);
    try {
      const restored = await setMovieWatchedInDb(
        supabase,
        originalMovie.id,
        false,
        null
      );
      setMovies((prev) =>
        prev.map((m) => (m.id === originalMovie.id ? restored : m))
      );
      pushToast(`Restored "${originalMovie.title}" to To Watch`, "info");
    } catch (err) {
      pushToast(
        err instanceof Error ? err.message : "Failed to undo watched action.",
        "error"
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleConfirmDelete() {
    if (!moviePendingDelete) return;
    const target = moviePendingDelete;
    setIsDeleting(true);
    setIsSaving(true);

    try {
      await deleteMovieInDb(supabase, target.id);
      setMovies((prev) => prev.filter((m) => m.id !== target.id));
      if (selectedMovieId === target.id) {
        setSelectedMovieId(null);
      }
      setMoviePendingDelete(null);
      pushToast(`Removed "${target.title}" from your watchlist`, "info");
    } catch (err) {
      pushToast(
        err instanceof Error ? err.message : "Failed to remove movie.",
        "error"
      );
    } finally {
      setIsDeleting(false);
      setIsSaving(false);
    }
  }

  function handlePickRandom() {
    const queue = movies.filter((m) => !m.watched);
    if (queue.length === 0) return;
    const randomMovie = queue[Math.floor(Math.random() * queue.length)];
    setSelectedMovieId(randomMovie.id);
    pushToast(`Tonight's pick: ${randomMovie.title}`, "info");
  }

  async function handleImportJsonFile(file: File) {
    try {
      const text = await file.text();
      const parsed = parseImportedWatchlistJson(text);
      const candidates = parsed.filter((m) => !existingTmdbIds.has(m.tmdb_id));

      if (candidates.length === 0) {
        pushToast(
          "All movies in that file are already in your watchlist.",
          "info"
        );
        return;
      }

      const startOrder =
        movies.length > 0
          ? Math.max(...movies.map((m) => m.sort_order)) + 1
          : 0;

      setIsSaving(true);
      const inserted = await importMoviesToDb(
        supabase,
        userId,
        candidates,
        startOrder
      );
      const fresh = await fetchUserMovies(supabase);
      setMovies(fresh);
      pushToast(
        `Imported ${inserted.length} movie${inserted.length === 1 ? "" : "s"}`,
        "success"
      );
    } catch (err) {
      pushToast(
        err instanceof Error ? err.message : "Failed to import JSON file.",
        "error"
      );
    } finally {
      setIsSaving(false);
    }
  }

  function handleResetFilters() {
    setSearchQuery("");
    setSelectedGenre("all");
    setSelectedDecade("all");
    setMinRating("all");
  }

  return (
    <div className="min-h-screen flex flex-col">
      <HeaderBar
        userEmail={userEmail}
        toWatchCount={counts.toWatch}
        watchedCount={counts.watched}
        totalCount={counts.all}
        isSaving={isSaving}
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenAddModal={() => setIsAddModalOpen(true)}
        onPickRandom={handlePickRandom}
        onSignOut={handleSignOut}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {loadError && (
          <div
            role="alert"
            className="mb-6 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            style={{
              backgroundColor: "var(--danger-soft)",
              color: "var(--danger)",
              border: "1px solid rgba(248, 113, 113, 0.25)",
            }}
          >
            <div className="flex items-start gap-2.5 text-sm">
              <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
              <div>
                <p className="font-medium">Could not sync with Supabase</p>
                <p className="text-xs opacity-90 mt-0.5">{loadError}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleRefreshFromDb}
              disabled={isRefreshing}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-red-500/20 hover:bg-red-500/30 transition-colors cursor-pointer self-start sm:self-auto"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`}
              />
              <span>Retry</span>
            </button>
          </div>
        )}

        <FilterToolbar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          counts={counts}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedGenre={selectedGenre}
          onGenreChange={setSelectedGenre}
          availableGenres={availableGenres}
          selectedDecade={selectedDecade}
          onDecadeChange={setSelectedDecade}
          availableDecades={availableDecades}
          minRating={minRating}
          onMinRatingChange={setMinRating}
          sortMode={sortMode}
          onSortModeChange={setSortMode}
          viewMode={viewMode}
          onViewModeChange={handleViewModeChange}
          showPriorityNumbers={showPriorityNumbers}
          onTogglePriorityNumbers={handleTogglePriorityNumbers}
          strikethroughWatched={strikethroughWatched}
          onToggleStrikethroughWatched={handleToggleStrikethroughWatched}
          onExportJson={() => exportMoviesToJson(movies)}
          onExportCsv={() => exportMoviesToCsv(movies)}
          onImportJsonFile={handleImportJsonFile}
          onResetFilters={handleResetFilters}
          hasActiveFilters={hasActiveFilters}
        />

        {/* Drag-and-drop status hint when filters/sort disable drag */}
        {filteredAndSortedMovies.length > 1 && !dragEnabled && (
          <div
            className="mb-4 text-xs px-3.5 py-2 rounded-xl flex items-center justify-between gap-2"
            style={{
              backgroundColor: "var(--bg-elevated)",
              color: "var(--text-muted)",
              border: "1px solid var(--border-subtle)",
            }}
          >
            <span>
              Drag-and-drop reordering is paused while sorting or filtering is
              active.
            </span>
            <button
              type="button"
              onClick={() => {
                setSortMode("custom");
                handleResetFilters();
              }}
              className="font-medium hover:underline cursor-pointer shrink-0"
              style={{ color: "var(--accent)" }}
            >
              Resume Custom Order
            </button>
          </div>
        )}

        {/* Movie List / Loading / Empty States */}
        {isRefreshing && movies.length === 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-5">
            {Array.from({ length: 10 }).map((_, index) => (
              <div
                key={index}
                className="rounded-2xl overflow-hidden flex flex-col"
                style={{
                  backgroundColor: "var(--bg-elevated)",
                  border: "1px solid var(--border-subtle)",
                }}
              >
                <div
                  className="aspect-[2/3] w-full animate-pulse"
                  style={{ backgroundColor: "var(--bg-surface)" }}
                />
                <div className="p-3.5 space-y-2.5">
                  <div
                    className="h-4 w-4/5 rounded-md animate-pulse"
                    style={{ backgroundColor: "var(--bg-surface)" }}
                  />
                  <div
                    className="h-3 w-1/2 rounded-md animate-pulse"
                    style={{ backgroundColor: "var(--bg-surface)" }}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : filteredAndSortedMovies.length === 0 ? (
          <div
            className="relative overflow-hidden rounded-3xl py-16 px-6 text-center animate-fade-slide"
            style={{
              backgroundColor: "var(--bg-elevated)",
              border: "1px dashed var(--border-strong)",
            }}
          >
            {movies.length === 0 ? (
              <div className="relative max-w-md mx-auto">
                <div
                  className="mx-auto mb-5 h-16 w-16 rounded-2xl flex items-center justify-center shadow-lg"
                  style={{
                    backgroundColor: "var(--accent-soft)",
                    color: "var(--accent)",
                    border: "1px solid rgba(229, 169, 60, 0.25)",
                  }}
                >
                  <Clapperboard className="h-8 w-8" />
                </div>
                <h2 className="text-xl font-semibold tracking-tight">
                  Your cinema queue is empty
                </h2>
                <p
                  className="text-sm mt-2 leading-relaxed"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Search TMDB to add your first film, drag cards to prioritize
                  what to watch next, and track everything you&apos;ve seen.
                </p>

                <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs">
                  {["TMDB Search", "Drag to Reorder", "Watch History"].map(
                    (feature) => (
                      <span
                        key={feature}
                        className="px-2.5 py-1 rounded-full font-medium"
                        style={{
                          backgroundColor: "var(--bg-surface)",
                          color: "var(--text-secondary)",
                          border: "1px solid var(--border-subtle)",
                        }}
                      >
                        {feature}
                      </span>
                    )
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(true)}
                  className="mt-6 inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:brightness-105 active:scale-[0.98] cursor-pointer"
                  style={{
                    backgroundColor: "var(--accent)",
                    color: "var(--accent-text)",
                  }}
                >
                  <Plus className="h-4 w-4 stroke-[2.5]" />
                  <span>Add Your First Movie</span>
                </button>
              </div>
            ) : hasActiveFilters ? (
              <div className="max-w-md mx-auto">
                <div
                  className="mx-auto mb-4 h-12 w-12 rounded-2xl flex items-center justify-center"
                  style={{
                    backgroundColor: "var(--bg-surface)",
                    color: "var(--text-muted)",
                  }}
                >
                  <SearchX className="h-6 w-6" />
                </div>
                <h2 className="text-base font-semibold">
                  No matching movies found
                </h2>
                <p
                  className="text-sm mt-1"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Try adjusting your search query or active filters.
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="mt-5 px-4 py-2 rounded-xl text-sm font-medium transition-colors hover:brightness-110 cursor-pointer"
                  style={{
                    backgroundColor: "var(--bg-surface)",
                    color: "var(--accent)",
                    border: "1px solid var(--border-subtle)",
                  }}
                >
                  Clear All Filters
                </button>
              </div>
            ) : activeTab === "to_watch" ? (
              <div className="max-w-md mx-auto">
                <div
                  className="mx-auto mb-4 h-12 w-12 rounded-2xl flex items-center justify-center"
                  style={{
                    backgroundColor: "var(--accent-soft)",
                    color: "var(--accent)",
                  }}
                >
                  <Sparkles className="h-6 w-6" />
                </div>
                <h2 className="text-base font-semibold">
                  You&apos;ve watched everything in your queue
                </h2>
                <p
                  className="text-sm mt-1"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Add new films to your To Watch list or review your journal in
                  the Watched tab.
                </p>
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(true)}
                  className="mt-5 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all hover:brightness-105 cursor-pointer"
                  style={{
                    backgroundColor: "var(--accent)",
                    color: "var(--accent-text)",
                  }}
                >
                  <Plus className="h-4 w-4 stroke-[2.5]" />
                  <span>Add Movie</span>
                </button>
              </div>
            ) : (
              <div className="max-w-md mx-auto">
                <div
                  className="mx-auto mb-4 h-12 w-12 rounded-2xl flex items-center justify-center"
                  style={{
                    backgroundColor: "var(--bg-surface)",
                    color: "var(--text-muted)",
                  }}
                >
                  <Film className="h-6 w-6" />
                </div>
                <h2 className="text-base font-semibold">No watched films yet</h2>
                <p
                  className="text-sm mt-1"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Movies you mark as watched will be preserved here with their
                  watch dates.
                </p>
              </div>
            )}
          </div>
        ) : (
          <SortableMovieGrid
            movies={filteredAndSortedMovies}
            viewMode={viewMode}
            dragEnabled={dragEnabled}
            showPriorityNumbers={showPriorityNumbers}
            strikethroughWatched={strikethroughWatched}
            onReorder={handleReorder}
            onOpenDetails={(movie) => setSelectedMovieId(movie.id)}
            onToggleWatched={handleToggleWatched}
            onRequestDelete={(movie) => setMoviePendingDelete(movie)}
          />
        )}
      </main>

      <AddMovieModal
        isOpen={isAddModalOpen}
        existingTmdbIds={existingTmdbIds}
        onClose={() => setIsAddModalOpen(false)}
        onAddMovie={handleAddMovie}
      />

      <MovieDetailsModal
        movie={selectedMovie}
        canReorderPosition={dragEnabled && movies.length > 1}
        onClose={() => setSelectedMovieId(null)}
        onToggleWatched={handleToggleWatched}
        onMoveToTop={handleMoveToTop}
        onMoveToBottom={handleMoveToBottom}
        onRequestDelete={(movie) => setMoviePendingDelete(movie)}
      />

      <ConfirmDeleteModal
        movie={moviePendingDelete}
        isDeleting={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setMoviePendingDelete(null)}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
