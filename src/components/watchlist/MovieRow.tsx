"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Check,
  ExternalLink,
  GripVertical,
  RotateCcw,
  Star,
  Trash2,
} from "lucide-react";
import { PosterImage } from "@/components/watchlist/PosterImage";
import {
  formatDisplayDate,
  formatRating,
  getImdbMovieUrl,
  getReleaseYear,
  getTmdbMovieUrl,
} from "@/lib/utils";
import type { Movie } from "@/types/movie";

interface MovieRowProps {
  movie: Movie;
  priorityNumber: number;
  showPriorityNumber: boolean;
  strikethroughWatched: boolean;
  dragEnabled: boolean;
  isOverlay?: boolean;
  onOpenDetails: (movie: Movie) => void;
  onToggleWatched: (movie: Movie) => void;
  onRequestDelete: (movie: Movie) => void;
}

export function MovieRow({
  movie,
  priorityNumber,
  showPriorityNumber,
  strikethroughWatched,
  dragEnabled,
  isOverlay = false,
  onOpenDetails,
  onToggleWatched,
  onRequestDelete,
}: MovieRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: movie.id,
    disabled: !dragEnabled || isOverlay,
  });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    backgroundColor: "var(--bg-elevated)",
    border: "1px solid var(--border-subtle)",
    boxShadow: isOverlay ? "0 18px 40px -10px rgba(0, 0, 0, 0.8)" : undefined,
  };

  const tmdbRating = formatRating(movie.tmdb_rating);
  const imdbRating = formatRating(movie.imdb_rating);
  const imdbUrl = getImdbMovieUrl(movie.imdb_id);
  const tmdbUrl = getTmdbMovieUrl(movie.tmdb_id);
  const year = getReleaseYear(movie.release_date);

  return (
    <article
      ref={isOverlay ? undefined : setNodeRef}
      style={style}
      className={`group rounded-2xl p-2.5 sm:p-3 flex items-center gap-3 sm:gap-4 transition-all duration-200 hover:-translate-y-[1px] hover:shadow-lg hover:border-white/20 ${
        isDragging ? "opacity-35" : "opacity-100"
      }`}
    >
      {/* Drag Handle */}
      {dragEnabled && (
        <button
          type="button"
          {...attributes}
          {...listeners}
          aria-label={`Drag to reorder ${movie.title}`}
          title="Drag to reorder"
          className="touch-none p-1.5 rounded-lg opacity-60 hover:opacity-100 cursor-grab active:cursor-grabbing shrink-0"
          style={{ color: "var(--text-muted)" }}
        >
          <GripVertical className="h-4 w-4" />
        </button>
      )}

      {/* Optional Priority Number */}
      {showPriorityNumber && (
        <span
          className="w-7 text-center font-mono text-xs font-semibold shrink-0"
          style={{
            color: movie.watched ? "var(--text-muted)" : "var(--accent)",
          }}
        >
          #{priorityNumber}
        </span>
      )}

      {/* Thumbnail Poster */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => onOpenDetails(movie)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onOpenDetails(movie);
          }
        }}
        className="relative h-16 w-11 rounded-lg overflow-hidden shrink-0 cursor-pointer"
        style={{ backgroundColor: "var(--bg-surface)" }}
      >
        <PosterImage
          posterPath={movie.poster_path}
          title={movie.title}
          size="w185"
          sizes="44px"
          className="transition-transform duration-300 ease-out group-hover:scale-105"
        />
      </div>

      {/* Main Metadata */}
      <div
        onClick={() => onOpenDetails(movie)}
        className="min-w-0 flex-1 cursor-pointer"
      >
        <div className="flex items-center gap-2">
          <h3
            className={`text-sm sm:text-base font-medium truncate ${
              movie.watched && strikethroughWatched
                ? "line-through opacity-60"
                : ""
            }`}
          >
            {movie.title}
          </h3>
          {movie.watched && (
            <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-500/15 text-emerald-400 shrink-0">
              <Check className="h-2.5 w-2.5" />
              Watched
            </span>
          )}
        </div>

        <div
          className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs mt-0.5"
          style={{ color: "var(--text-secondary)" }}
        >
          <span>{year}</span>
          {movie.director && (
            <>
              <span>•</span>
              <span className="truncate max-w-[180px]">{movie.director}</span>
            </>
          )}
          {movie.genres.length > 0 && (
            <>
              <span className="hidden md:inline">•</span>
              <span
                className="hidden md:inline truncate max-w-[220px]"
                style={{ color: "var(--text-muted)" }}
              >
                {movie.genres
                  .slice(0, 2)
                  .map((g) => g.name)
                  .join(", ")}
              </span>
            </>
          )}
          {movie.watched && movie.date_watched && (
            <>
              <span className="hidden sm:inline">•</span>
              <span
                className="hidden sm:inline"
                style={{ color: "var(--text-muted)" }}
              >
                Watched {formatDisplayDate(movie.date_watched)}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Ratings */}
      <div className="hidden sm:flex items-center gap-2 shrink-0">
        {imdbRating && (
          <span className="px-2 py-0.5 rounded-md text-xs font-mono font-semibold bg-amber-400/15 text-amber-300">
            IMDb {imdbRating}
          </span>
        )}
        {tmdbRating && (
          <span
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-mono"
            style={{
              backgroundColor: "var(--bg-surface)",
              color: "var(--text-secondary)",
            }}
          >
            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
            {tmdbRating}
          </span>
        )}
      </div>

      {/* External Links + Actions */}
      <div className="flex items-center gap-1.5 shrink-0 sm:opacity-80 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 transition-opacity duration-200">
        {imdbUrl && (
          <a
            href={imdbUrl}
            target="_blank"
            rel="noopener noreferrer"
            title="Open on IMDb"
            className="hidden md:inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-[11px] font-medium hover:brightness-125 transition-all"
            style={{
              backgroundColor: "var(--bg-surface)",
              color: "var(--text-secondary)",
            }}
          >
            <span>IMDb</span>
            <ExternalLink className="h-2.5 w-2.5" />
          </a>
        )}
        <a
          href={tmdbUrl}
          target="_blank"
          rel="noopener noreferrer"
          title="Open on TMDB"
          className="hidden lg:inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-[11px] font-medium hover:brightness-125 transition-all"
          style={{
            backgroundColor: "var(--bg-surface)",
            color: "var(--text-secondary)",
          }}
        >
          <span>TMDB</span>
          <ExternalLink className="h-2.5 w-2.5" />
        </a>

        <button
          type="button"
          onClick={() => onToggleWatched(movie)}
          title={movie.watched ? "Mark as unwatched" : "Mark as watched"}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium transition-colors hover:brightness-110 cursor-pointer"
          style={{
            backgroundColor: movie.watched
              ? "var(--bg-surface)"
              : "var(--accent-soft)",
            color: movie.watched ? "var(--text-secondary)" : "var(--accent)",
          }}
        >
          {movie.watched ? (
            <>
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Unwatch</span>
            </>
          ) : (
            <>
              <Check className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Watched</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => onRequestDelete(movie)}
          aria-label={`Remove ${movie.title}`}
          title="Remove permanently"
          className="p-1.5 rounded-xl transition-colors hover:bg-red-500/15 hover:text-red-400 cursor-pointer"
          style={{ color: "var(--text-muted)" }}
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </article>
  );
}
