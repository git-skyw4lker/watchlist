"use client";

import { useEffect } from "react";
import {
  ArrowDownToLine,
  ArrowUpToLine,
  Calendar,
  Check,
  Clock,
  ExternalLink,
  RotateCcw,
  Star,
  Trash2,
  User,
  X,
} from "lucide-react";
import { PosterImage } from "@/components/watchlist/PosterImage";
import {
  formatDisplayDate,
  formatRating,
  formatRuntime,
  getImdbMovieUrl,
  getReleaseYear,
  getTmdbMovieUrl,
} from "@/lib/utils";
import type { Movie } from "@/types/movie";

interface MovieDetailsModalProps {
  movie: Movie | null;
  canReorderPosition: boolean;
  onClose: () => void;
  onToggleWatched: (movie: Movie) => void;
  onMoveToTop: (movieId: string) => void;
  onMoveToBottom: (movieId: string) => void;
  onRequestDelete: (movie: Movie) => void;
}

export function MovieDetailsModal({
  movie,
  canReorderPosition,
  onClose,
  onToggleWatched,
  onMoveToTop,
  onMoveToBottom,
  onRequestDelete,
}: MovieDetailsModalProps) {
  useEffect(() => {
    if (!movie) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [movie, onClose]);

  if (!movie) return null;

  const year = getReleaseYear(movie.release_date);
  const runtime = formatRuntime(movie.runtime);
  const tmdbRating = formatRating(movie.tmdb_rating);
  const imdbRating = formatRating(movie.imdb_rating);
  const tmdbUrl = getTmdbMovieUrl(movie.tmdb_id);
  const imdbUrl = getImdbMovieUrl(movie.imdb_id);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="movie-details-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl overflow-hidden shadow-2xl animate-fade-slide my-auto"
        style={{
          backgroundColor: "var(--bg-elevated)",
          border: "1px solid var(--border-strong)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col sm:flex-row">
          {/* Poster column */}
          <div
            className="relative w-full sm:w-56 aspect-[2/3] shrink-0"
            style={{ backgroundColor: "var(--bg-surface)" }}
          >
            <PosterImage
              posterPath={movie.poster_path}
              title={movie.title}
              size="w500"
              sizes="(max-width: 640px) 100vw, 224px"
            />
          </div>

          {/* Info column */}
          <div className="flex-1 p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2
                    id="movie-details-title"
                    className="text-xl sm:text-2xl font-semibold tracking-tight leading-snug"
                  >
                    {movie.title}
                  </h2>
                  {movie.original_title &&
                    movie.original_title !== movie.title && (
                      <p
                        className="text-xs mt-0.5 italic"
                        style={{ color: "var(--text-muted)" }}
                      >
                        {movie.original_title}
                      </p>
                    )}
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close movie details"
                  className="p-1.5 rounded-xl opacity-70 hover:opacity-100 transition-opacity cursor-pointer shrink-0"
                  style={{ backgroundColor: "var(--bg-surface)" }}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Key Specs */}
              <div
                className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs sm:text-sm mt-3"
                style={{ color: "var(--text-secondary)" }}
              >
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 opacity-70" />
                  {year}
                </span>
                {runtime && (
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 opacity-70" />
                    {runtime}
                  </span>
                )}
                {movie.director && (
                  <span className="inline-flex items-center gap-1">
                    <User className="h-3.5 w-3.5 opacity-70" />
                    {movie.director}
                  </span>
                )}
              </div>

              {/* Genres */}
              {movie.genres.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {movie.genres.map((genre) => (
                    <span
                      key={genre.id}
                      className="text-[11px] px-2.5 py-0.5 rounded-full"
                      style={{
                        backgroundColor: "var(--bg-surface)",
                        color: "var(--text-secondary)",
                        border: "1px solid var(--border-subtle)",
                      }}
                    >
                      {genre.name}
                    </span>
                  ))}
                </div>
              )}

              {/* Ratings + External Links */}
              <div className="flex flex-wrap items-center gap-2 mt-4">
                {tmdbRating && (
                  <span
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono font-medium"
                    style={{
                      backgroundColor: "var(--bg-surface)",
                      color: "var(--text-primary)",
                    }}
                  >
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    TMDB {tmdbRating}
                  </span>
                )}

                {imdbRating && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-mono font-semibold bg-amber-400/20 text-amber-300">
                    IMDb {imdbRating}
                  </span>
                )}

                {imdbUrl && (
                  <a
                    href={imdbUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium hover:brightness-125 transition-all"
                    style={{
                      backgroundColor: "var(--bg-surface)",
                      color: "var(--accent)",
                    }}
                  >
                    <span>IMDb</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}

                <a
                  href={tmdbUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium hover:brightness-125 transition-all"
                  style={{
                    backgroundColor: "var(--bg-surface)",
                    color: "var(--text-secondary)",
                  }}
                >
                  <span>TMDB</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>

              {/* Overview */}
              {movie.overview ? (
                <p
                  className="text-xs sm:text-sm leading-relaxed mt-4 max-h-40 overflow-y-auto pr-1"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {movie.overview}
                </p>
              ) : (
                <p
                  className="text-xs italic mt-4"
                  style={{ color: "var(--text-muted)" }}
                >
                  No overview available.
                </p>
              )}

              {/* Journal dates */}
              <div
                className="mt-4 pt-3 text-xs flex flex-wrap gap-4"
                style={{
                  borderTop: "1px solid var(--border-subtle)",
                  color: "var(--text-muted)",
                }}
              >
                <span>Added {formatDisplayDate(movie.date_added)}</span>
                {movie.watched && movie.date_watched && (
                  <span className="text-emerald-400">
                    Watched {formatDisplayDate(movie.date_watched)}
                  </span>
                )}
              </div>
            </div>

            {/* Footer Action Buttons */}
            <div className="flex flex-wrap items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => onToggleWatched(movie)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all hover:brightness-110 cursor-pointer"
                style={{
                  backgroundColor: movie.watched
                    ? "var(--bg-surface)"
                    : "var(--accent)",
                  color: movie.watched
                    ? "var(--text-primary)"
                    : "var(--accent-text)",
                }}
              >
                {movie.watched ? (
                  <>
                    <RotateCcw className="h-4 w-4" />
                    <span>Mark Unwatched</span>
                  </>
                ) : (
                  <>
                    <Check className="h-4 w-4" />
                    <span>Mark as Watched</span>
                  </>
                )}
              </button>

              {canReorderPosition && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      onMoveToTop(movie.id);
                      onClose();
                    }}
                    title="Move to #1 position"
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-medium transition-colors hover:brightness-110 cursor-pointer"
                    style={{
                      backgroundColor: "var(--bg-surface)",
                      color: "var(--text-secondary)",
                    }}
                  >
                    <ArrowUpToLine className="h-3.5 w-3.5" />
                    <span>Top</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onMoveToBottom(movie.id);
                      onClose();
                    }}
                    title="Move to bottom of queue"
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-medium transition-colors hover:brightness-110 cursor-pointer"
                    style={{
                      backgroundColor: "var(--bg-surface)",
                      color: "var(--text-secondary)",
                    }}
                  >
                    <ArrowDownToLine className="h-3.5 w-3.5" />
                    <span>Bottom</span>
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onRequestDelete(movie);
                }}
                className="ml-auto inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-red-400 hover:bg-red-500/15 transition-colors cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Remove</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
