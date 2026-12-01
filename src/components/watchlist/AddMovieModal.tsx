"use client";

import { useEffect, useRef, useState } from "react";
import {
  Check,
  ExternalLink,
  Film,
  Loader2,
  Plus,
  Search,
  Star,
  X,
} from "lucide-react";
import { PosterImage } from "@/components/watchlist/PosterImage";
import {
  formatRating,
  formatRuntime,
  getImdbMovieUrl,
  getReleaseYear,
  getTmdbMovieUrl,
} from "@/lib/utils";
import type {
  NewMoviePayload,
  TmdbMovieDetails,
  TmdbSearchResult,
} from "@/types/movie";

interface AddMovieModalProps {
  isOpen: boolean;
  existingTmdbIds: Set<number>;
  onClose: () => void;
  onAddMovie: (movie: NewMoviePayload) => Promise<void>;
}

export function AddMovieModal({
  isOpen,
  existingTmdbIds,
  onClose,
  onAddMovie,
}: AddMovieModalProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<TmdbSearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [detailsCache, setDetailsCache] = useState<
    Record<number, TmdbMovieDetails>
  >({});
  const [loadingDetailsId, setLoadingDetailsId] = useState<number | null>(null);
  const [addingId, setAddingId] = useState<number | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const timer = setTimeout(() => inputRef.current?.focus(), 60);

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", handleKey);
    };
  }, [isOpen, onClose]);

  function handleQueryChange(nextValue: string) {
    setQuery(nextValue);
    const trimmed = nextValue.trim();
    if (!trimmed) {
      setResults([]);
      setSearchError(null);
      setHasSearched(false);
      setSearching(false);
    } else {
      setSearching(true);
      setSearchError(null);
    }
  }

  useEffect(() => {
    if (!isOpen) return;

    const trimmed = query.trim();
    if (!trimmed) return;

    const controller = new AbortController();

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/tmdb/search?q=${encodeURIComponent(trimmed)}`,
          { signal: controller.signal }
        );
        const data = (await res.json()) as {
          results?: TmdbSearchResult[];
          error?: string;
        };

        if (!res.ok) {
          throw new Error(data.error || "Failed to search movies.");
        }

        setResults(data.results ?? []);
        setHasSearched(true);
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        setSearchError(
          err instanceof Error
            ? err.message
            : "Could not reach movie search API."
        );
        setResults([]);
      } finally {
        if (!controller.signal.aborted) {
          setSearching(false);
        }
      }
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, isOpen]);

  async function loadDetails(tmdbId: number): Promise<TmdbMovieDetails> {
    if (detailsCache[tmdbId]) {
      return detailsCache[tmdbId];
    }

    setLoadingDetailsId(tmdbId);
    try {
      const res = await fetch(`/api/tmdb/movie/${tmdbId}`);
      const data = (await res.json()) as {
        movie?: TmdbMovieDetails;
        error?: string;
      };
      if (!res.ok || !data.movie) {
        throw new Error(data.error || "Failed to load movie details.");
      }

      setDetailsCache((prev) => ({ ...prev, [tmdbId]: data.movie! }));
      return data.movie;
    } finally {
      setLoadingDetailsId((current) => (current === tmdbId ? null : current));
    }
  }

  async function handleSelectResult(result: TmdbSearchResult) {
    if (selectedId === result.tmdb_id) {
      setSelectedId(null);
      return;
    }
    setSelectedId(result.tmdb_id);
    if (!detailsCache[result.tmdb_id]) {
      try {
        await loadDetails(result.tmdb_id);
      } catch {
        // Detail preview fallback still shows basic TMDB result
      }
    }
  }

  async function handleAdd(result: TmdbSearchResult) {
    if (existingTmdbIds.has(result.tmdb_id) || addingId !== null) return;

    setAddingId(result.tmdb_id);
    setSearchError(null);
    try {
      const details = await loadDetails(result.tmdb_id);
      await onAddMovie({
        tmdb_id: details.tmdb_id,
        imdb_id: details.imdb_id,
        title: details.title,
        original_title: details.original_title,
        release_date: details.release_date,
        poster_path: details.poster_path,
        overview: details.overview,
        genres: details.genres,
        director: details.director,
        runtime: details.runtime,
        tmdb_rating: details.tmdb_rating,
        imdb_rating: details.imdb_rating,
      });
    } catch (err) {
      setSearchError(
        err instanceof Error ? err.message : "Failed to add movie."
      );
    } finally {
      setAddingId(null);
    }
  }

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-movie-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-fade-slide my-auto"
        style={{
          backgroundColor: "var(--bg-elevated)",
          border: "1px solid var(--border-strong)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="px-5 py-4 flex items-center justify-between gap-3"
          style={{ borderBottom: "1px solid var(--border-subtle)" }}
        >
          <div>
            <h2 id="add-movie-modal-title" className="text-lg font-semibold">
              Add Movie to Watchlist
            </h2>
            <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
              Search TMDB to add films to the bottom of your queue
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close add movie modal"
            className="p-2 rounded-xl opacity-70 hover:opacity-100 transition-opacity cursor-pointer"
            style={{ backgroundColor: "var(--bg-surface)" }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Search Input */}
        <div
          className="px-5 py-3.5"
          style={{ borderBottom: "1px solid var(--border-subtle)" }}
        >
          <div className="relative">
            <Search
              className="h-4 w-4 absolute left-3.5 top-1/2 -translate-y-1/2"
              style={{ color: "var(--text-muted)" }}
            />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => handleQueryChange(e.target.value)}
              placeholder="Search by movie title (e.g., Dune, Blade Runner, Parasite)..."
              aria-label="Search movies on TMDB"
              className="w-full rounded-xl pl-10 pr-10 py-3 text-sm outline-none focus:ring-2 focus:ring-amber-400/40"
              style={{
                backgroundColor: "var(--bg-surface)",
                border: "1px solid var(--border-subtle)",
                color: "var(--text-primary)",
              }}
            />
            {searching && (
              <Loader2 className="h-4 w-4 animate-spin absolute right-3.5 top-1/2 -translate-y-1/2 text-amber-400" />
            )}
          </div>
        </div>

        {/* Results Container */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
          {searchError && (
            <div
              role="alert"
              className="rounded-xl px-4 py-3 text-sm"
              style={{
                backgroundColor: "var(--danger-soft)",
                color: "var(--danger)",
                border: "1px solid rgba(248, 113, 113, 0.25)",
              }}
            >
              {searchError}
            </div>
          )}

          {!query.trim() && !searching && (
            <div className="py-14 text-center space-y-2">
              <Film
                className="h-10 w-10 mx-auto opacity-30"
                style={{ color: "var(--text-muted)" }}
              />
              <p
                className="text-sm font-medium"
                style={{ color: "var(--text-secondary)" }}
              >
                Type a movie title to start searching
              </p>
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                Click any result to inspect director, runtime, and IMDb info
                before adding
              </p>
            </div>
          )}

          {query.trim() && !searching && hasSearched && results.length === 0 && !searchError && (
            <div className="py-12 text-center space-y-1.5">
              <p
                className="text-sm font-medium"
                style={{ color: "var(--text-secondary)" }}
              >
                No movies found for &ldquo;{query.trim()}&rdquo;
              </p>
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                Try checking the spelling or searching with fewer words
              </p>
            </div>
          )}

          {results.map((item) => {
            const alreadyAdded = existingTmdbIds.has(item.tmdb_id);
            const isSelected = selectedId === item.tmdb_id;
            const details = detailsCache[item.tmdb_id];
            const isAdding = addingId === item.tmdb_id;
            const isLoadingDetails = loadingDetailsId === item.tmdb_id;
            const tmdbRating = formatRating(
              details?.tmdb_rating ?? item.tmdb_rating
            );
            const imdbRating = formatRating(details?.imdb_rating);
            const imdbUrl = getImdbMovieUrl(details?.imdb_id);

            return (
              <div
                key={item.tmdb_id}
                className="rounded-2xl p-3 sm:p-3.5 transition-colors"
                style={{
                  backgroundColor: isSelected
                    ? "var(--bg-surface-hover)"
                    : "var(--bg-surface)",
                  border: `1px solid ${
                    isSelected
                      ? "var(--border-strong)"
                      : "var(--border-subtle)"
                  }`,
                }}
              >
                <div className="flex gap-3.5 items-start">
                  {/* Poster */}
                  <button
                    type="button"
                    onClick={() => handleSelectResult(item)}
                    className="relative h-24 w-16 rounded-xl overflow-hidden shrink-0 cursor-pointer"
                    style={{ backgroundColor: "var(--bg-elevated)" }}
                  >
                    <PosterImage
                      posterPath={item.poster_path}
                      title={item.title}
                      size="w185"
                      sizes="64px"
                    />
                  </button>

                  {/* Info */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => handleSelectResult(item)}
                        className="text-left cursor-pointer group"
                      >
                        <h3 className="text-sm sm:text-base font-semibold leading-snug group-hover:text-amber-300 transition-colors">
                          {item.title}{" "}
                          <span
                            className="font-normal text-xs sm:text-sm"
                            style={{ color: "var(--text-muted)" }}
                          >
                            ({getReleaseYear(item.release_date)})
                          </span>
                        </h3>
                      </button>

                      {/* Add / Added button */}
                      <button
                        type="button"
                        disabled={alreadyAdded || isAdding}
                        onClick={() => handleAdd(item)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 transition-all cursor-pointer disabled:cursor-default"
                        style={
                          alreadyAdded
                            ? {
                                backgroundColor: "var(--success-soft)",
                                color: "var(--success)",
                              }
                            : {
                                backgroundColor: "var(--accent)",
                                color: "var(--accent-text)",
                              }
                        }
                      >
                        {isAdding ? (
                          <>
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            <span>Adding</span>
                          </>
                        ) : alreadyAdded ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            <span>In Watchlist</span>
                          </>
                        ) : (
                          <>
                            <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
                            <span>Add</span>
                          </>
                        )}
                      </button>
                    </div>

                    {/* Ratings line */}
                    <div className="flex flex-wrap items-center gap-2 mt-1.5">
                      {tmdbRating && (
                        <span className="inline-flex items-center gap-1 text-xs font-mono text-amber-300">
                          <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                          TMDB {tmdbRating}
                        </span>
                      )}
                      {imdbRating && (
                        <span className="text-xs font-mono px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-300">
                          IMDb {imdbRating}
                        </span>
                      )}
                      {isLoadingDetails && (
                        <span
                          className="inline-flex items-center gap-1 text-xs"
                          style={{ color: "var(--text-muted)" }}
                        >
                          <Loader2 className="h-3 w-3 animate-spin" />
                          Loading credits &amp; IMDb info...
                        </span>
                      )}
                    </div>

                    {item.overview && (
                      <p
                        className={`text-xs leading-relaxed mt-2 ${
                          isSelected ? "" : "line-clamp-2"
                        }`}
                        style={{ color: "var(--text-secondary)" }}
                      >
                        {item.overview}
                      </p>
                    )}

                    {/* Expanded Metadata */}
                    {isSelected && details && (
                      <div
                        className="mt-3 pt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs"
                        style={{
                          borderTop: "1px solid var(--border-subtle)",
                          color: "var(--text-secondary)",
                        }}
                      >
                        {details.director && (
                          <span>
                            <strong className="font-medium">Director:</strong>{" "}
                            {details.director}
                          </span>
                        )}
                        {formatRuntime(details.runtime) && (
                          <span>
                            <strong className="font-medium">Runtime:</strong>{" "}
                            {formatRuntime(details.runtime)}
                          </span>
                        )}
                        {details.genres.length > 0 && (
                          <span>
                            <strong className="font-medium">Genres:</strong>{" "}
                            {details.genres.map((g) => g.name).join(", ")}
                          </span>
                        )}
                        <div className="flex items-center gap-2 ml-auto">
                          {imdbUrl && (
                            <a
                              href={imdbUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-amber-300 hover:underline"
                            >
                              IMDb <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                          <a
                            href={getTmdbMovieUrl(details.tmdb_id)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 hover:underline"
                          >
                            TMDB <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
