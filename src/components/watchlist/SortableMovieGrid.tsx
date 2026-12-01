"use client";

import { useState } from "react";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { MovieCard } from "@/components/watchlist/MovieCard";
import { MovieRow } from "@/components/watchlist/MovieRow";
import type { Movie, ViewMode } from "@/types/movie";

interface SortableMovieGridProps {
  movies: Movie[];
  viewMode: ViewMode;
  dragEnabled: boolean;
  showPriorityNumbers: boolean;
  strikethroughWatched: boolean;
  onReorder: (activeId: string, overId: string) => void;
  onOpenDetails: (movie: Movie) => void;
  onToggleWatched: (movie: Movie) => void;
  onRequestDelete: (movie: Movie) => void;
}

export function SortableMovieGrid({
  movies,
  viewMode,
  dragEnabled,
  showPriorityNumbers,
  strikethroughWatched,
  onReorder,
  onOpenDetails,
  onToggleWatched,
  onRequestDelete,
}: SortableMovieGridProps) {
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 6,
      },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 150,
        tolerance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const activeMovie = activeId
    ? movies.find((m) => m.id === activeId) ?? null
    : null;
  const activeIndex = activeId
    ? movies.findIndex((m) => m.id === activeId)
    : -1;

  function handleDragStart(event: DragStartEvent) {
    setActiveId(String(event.active.id));
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveId(null);

    if (over && active.id !== over.id) {
      onReorder(String(active.id), String(over.id));
    }
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setActiveId(null)}
    >
      <SortableContext
        items={movies.map((m) => m.id)}
        strategy={
          viewMode === "grid"
            ? rectSortingStrategy
            : verticalListSortingStrategy
        }
      >
        {viewMode === "grid" ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-5">
            {movies.map((movie, index) => (
              <MovieCard
                key={movie.id}
                movie={movie}
                priorityNumber={index + 1}
                showPriorityNumber={showPriorityNumbers}
                strikethroughWatched={strikethroughWatched}
                dragEnabled={dragEnabled}
                onOpenDetails={onOpenDetails}
                onToggleWatched={onToggleWatched}
                onRequestDelete={onRequestDelete}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            {movies.map((movie, index) => (
              <MovieRow
                key={movie.id}
                movie={movie}
                priorityNumber={index + 1}
                showPriorityNumber={showPriorityNumbers}
                strikethroughWatched={strikethroughWatched}
                dragEnabled={dragEnabled}
                onOpenDetails={onOpenDetails}
                onToggleWatched={onToggleWatched}
                onRequestDelete={onRequestDelete}
              />
            ))}
          </div>
        )}
      </SortableContext>

      <DragOverlay adjustScale={false}>
        {activeMovie ? (
          viewMode === "grid" ? (
            <div className="w-[180px] sm:w-[210px]">
              <MovieCard
                movie={activeMovie}
                priorityNumber={activeIndex + 1}
                showPriorityNumber={showPriorityNumbers}
                strikethroughWatched={strikethroughWatched}
                dragEnabled={false}
                isOverlay
                onOpenDetails={() => {}}
                onToggleWatched={() => {}}
                onRequestDelete={() => {}}
              />
            </div>
          ) : (
            <MovieRow
              movie={activeMovie}
              priorityNumber={activeIndex + 1}
              showPriorityNumber={showPriorityNumbers}
              strikethroughWatched={strikethroughWatched}
              dragEnabled={false}
              isOverlay
              onOpenDetails={() => {}}
              onToggleWatched={() => {}}
              onRequestDelete={() => {}}
            />
          )
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
