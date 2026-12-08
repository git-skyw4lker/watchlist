"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Check,
  GripVertical,
  RotateCcw,
  Star,
  Trash2,
} from "lucide-react";
import { PosterImage } from "@/components/watchlist/PosterImage";
import {
  formatDisplayDate,
  formatRating,
  getReleaseYear,
} from "@/lib/utils";
import type { Movie } from "@/types/movie";

interface MovieCardProps {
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

export function MovieCard({
  movie,
  priorityNumber,
  showPriorityNumber,
  strikethroughWatched,
  dragEnabled,
  isOverlay = false,
  onOpenDetails,
  onToggleWatched,
  onRequestDelete,
}: MovieCardProps) {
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
    boxShadow: isOverlay ? "0 24px 50px -12px rgba(0, 0, 0, 0.85)" : undefined,
  };

  const tmdbRating = formatRating(movie.tmdb_rating);
  const imdbRating = formatRating(movie.imdb_rating);
  const year = getReleaseYear(movie.release_date);

  return (
    <article
      ref={isOverlay ? undefined : setNodeRef}
      style={style}
      className={`group relative rounded-2xl overflow-hidden flex flex-col transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-2xl hover:border-white/20 ${
        isDragging ? "opacity-35 scale-[0.98]" : "opacity-100"
      }`}
    >
      {/* Poster Area */}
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
        aria-label={`View details for ${movie.title}`}
        className="relative aspect-[2/3] w-full overflow-hidden cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
        style={{ backgroundColor: "var(--bg-surface)" }}
      >
        <PosterImage
          posterPath={movie.poster_path}
          title={movie.title}
          size="w500"
          className="transition-transform duration-500 ease-out group-hover:scale-[1.06]"
        />

        {/* Subtle bottom gradient for legibility */}
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/85 via-black/35 to-transparent pointer-events-none transition-opacity duration-300" />

        {/* Desktop Hover Quick-Actions Overlay */}
        {!isOverlay && (
          <div className="hidden sm:flex absolute inset-0 items-center justify-center gap-2 bg-black/45 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-200 z-10">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleWatched(movie);
              }}
              title={movie.watched ? "Mark as unwatched" : "Mark as watched"}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold shadow-lg transition-transform duration-150 hover:scale-105 active:scale-95 cursor-pointer"
              style={{
                backgroundColor: movie.watched
                  ? "rgba(24, 24, 28, 0.9)"
                  : "var(--accent)",
                color: movie.watched ? "#f4f4f6" : "var(--accent-text)",
                border: movie.watched
                  ? "1px solid rgba(255, 255, 255, 0.16)"
                  : "none",
              }}
            >
              {movie.watched ? (
                <>
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Unwatch</span>
                </>
              ) : (
                <>
                  <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                  <span>Watched</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onRequestDelete(movie);
              }}
              aria-label={`Remove ${movie.title}`}
              title="Remove permanently"
              className="p-2 rounded-xl bg-black/75 text-zinc-200 border border-white/15 shadow-lg transition-all duration-150 hover:bg-red-500 hover:text-white hover:border-red-400 hover:scale-105 active:scale-95 cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Priority Badge */}
        {showPriorityNumber && (
          <span
            className="absolute top-2.5 left-2.5 z-20 px-2 py-0.5 rounded-lg text-[11px] font-mono font-semibold backdrop-blur-md"
            style={{
              backgroundColor: "rgba(10, 10, 14, 0.78)",
              color: movie.watched ? "#a1a6b3" : "#f5c469",
              border: "1px solid rgba(255, 255, 255, 0.12)",
            }}
          >
            #{priorityNumber}
          </span>
        )}

        {/* Drag Handle */}
        {dragEnabled && (
          <button
            type="button"
            {...attributes}
            {...listeners}
            onClick={(e) => e.stopPropagation()}
            aria-label={`Drag to reorder ${movie.title}`}
            title="Drag to reorder"
            className="touch-none absolute top-2.5 right-2.5 z-20 p-1.5 rounded-lg backdrop-blur-md opacity-85 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition-opacity cursor-grab active:cursor-grabbing"
            style={{
              backgroundColor: "rgba(10, 10, 14, 0.76)",
              color: "#f4f4f6",
              border: "1px solid rgba(255, 255, 255, 0.14)",
            }}
          >
            <GripVertical className="h-4 w-4" />
          </button>
        )}

        {/* Watched pill on poster */}
        {movie.watched && (
          <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/20 text-emerald-300 backdrop-blur-md border border-emerald-400/25">
            <Check className="h-3 w-3" />
            <span>Watched</span>
          </span>
        )}

        {/* Ratings overlay bottom right */}
        {(tmdbRating || imdbRating) && (
          <div className="absolute bottom-2.5 right-2.5 flex items-center gap-1.5">
            {imdbRating && (
              <span
                title="IMDb Rating"
                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[11px] font-mono font-semibold bg-amber-400/90 text-black"
              >
                IMDb {imdbRating}
              </span>
            )}
            {tmdbRating && (
              <span
                title="TMDB Rating"
                className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[11px] font-mono font-medium bg-black/75 text-zinc-100 backdrop-blur-md border border-white/15"
              >
                <Star className="h-2.5 w-2.5 fill-amber-400 text-amber-400" />
                {tmdbRating}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
        <div
          onClick={() => onOpenDetails(movie)}
          className="cursor-pointer space-y-1"
        >
          <h3
            className={`font-medium text-sm leading-snug line-clamp-2 ${
              movie.watched && strikethroughWatched
                ? "line-through opacity-60"
                : ""
            }`}
          >
            {movie.title}
          </h3>
          <p
            className="text-xs truncate"
            style={{ color: "var(--text-secondary)" }}
          >
            {year}
            {movie.director ? ` • ${movie.director}` : ""}
          </p>
          {movie.watched && movie.date_watched && (
            <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
              Watched {formatDisplayDate(movie.date_watched)}
            </p>
          )}
        </div>

        {/* Clean Action Row */}
        <div className="flex items-center gap-1.5 pt-1">
          <button
            type="button"
            onClick={() => onToggleWatched(movie)}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium transition-colors hover:brightness-110 cursor-pointer"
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
                <span>Unwatch</span>
              </>
            ) : (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>Watched</span>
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
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
}
