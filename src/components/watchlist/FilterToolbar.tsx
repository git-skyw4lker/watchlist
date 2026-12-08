"use client";

import { useRef, useState } from "react";
import {
  Search,
  X,
  LayoutGrid,
  List,
  SlidersHorizontal,
  ArrowUpDown,
  Download,
  Upload,
  Hash,
  Strikethrough,
  ChevronDown,
} from "lucide-react";
import type { SortMode, ViewMode, WatchlistTab } from "@/types/movie";

interface FilterToolbarProps {
  activeTab: WatchlistTab;
  onTabChange: (tab: WatchlistTab) => void;
  counts: {
    toWatch: number;
    watched: number;
    all: number;
  };
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedGenre: string;
  onGenreChange: (genre: string) => void;
  availableGenres: string[];
  selectedDecade: string;
  onDecadeChange: (decade: string) => void;
  availableDecades: string[];
  minRating: string;
  onMinRatingChange: (rating: string) => void;
  sortMode: SortMode;
  onSortModeChange: (mode: SortMode) => void;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  showPriorityNumbers: boolean;
  onTogglePriorityNumbers: () => void;
  strikethroughWatched: boolean;
  onToggleStrikethroughWatched: () => void;
  onExportJson: () => void;
  onExportCsv: () => void;
  onImportJsonFile: (file: File) => void;
  onResetFilters: () => void;
  hasActiveFilters: boolean;
}

export function FilterToolbar({
  activeTab,
  onTabChange,
  counts,
  searchQuery,
  onSearchChange,
  selectedGenre,
  onGenreChange,
  availableGenres,
  selectedDecade,
  onDecadeChange,
  availableDecades,
  minRating,
  onMinRatingChange,
  sortMode,
  onSortModeChange,
  viewMode,
  onViewModeChange,
  showPriorityNumbers,
  onTogglePriorityNumbers,
  strikethroughWatched,
  onToggleStrikethroughWatched,
  onExportJson,
  onExportCsv,
  onImportJsonFile,
  onResetFilters,
  hasActiveFilters,
}: FilterToolbarProps) {
  const [showFilters, setShowFilters] = useState(false);
  const [showOptionsMenu, setShowOptionsMenu] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const tabs: { id: WatchlistTab; label: string; count: number }[] = [
    { id: "to_watch", label: "To Watch", count: counts.toWatch },
    { id: "watched", label: "Watched", count: counts.watched },
    { id: "all", label: "All Movies", count: counts.all },
  ];

  return (
    <section className="space-y-3 mb-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* Tabs */}
        <nav
          aria-label="Watchlist views"
          className="inline-flex p-1 rounded-xl w-full sm:w-auto self-start"
          style={{
            backgroundColor: "var(--bg-elevated)",
            border: "1px solid var(--border-subtle)",
          }}
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className="flex-1 sm:flex-initial justify-center px-2.5 sm:px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all flex items-center gap-1.5 sm:gap-2 cursor-pointer whitespace-nowrap"
                style={
                  isActive
                    ? {
                        backgroundColor: "var(--bg-surface-hover)",
                        color: "var(--text-primary)",
                      }
                    : { color: "var(--text-secondary)" }
                }
              >
                <span>{tab.label}</span>
                <span
                  className="text-[11px] sm:text-xs font-mono px-1.5 py-0.5 rounded-md"
                  style={{
                    backgroundColor: isActive
                      ? "var(--accent-soft)"
                      : "var(--bg-surface)",
                    color: isActive ? "var(--accent)" : "var(--text-muted)",
                  }}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Search + Sort + View Controls */}
        <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2 flex-1 lg:justify-end">
          {/* Search within watchlist */}
          <div className="relative w-full sm:flex-1 sm:min-w-[200px] sm:max-w-sm">
            <Search
              className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2"
              style={{ color: "var(--text-muted)" }}
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search your watchlist..."
              aria-label="Search movies in your watchlist"
              className="w-full rounded-xl pl-9 pr-8 py-2 text-sm outline-none transition-colors focus:ring-2 focus:ring-amber-400/35"
              style={{
                backgroundColor: "var(--bg-elevated)",
                border: "1px solid var(--border-subtle)",
                color: "var(--text-primary)",
              }}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded opacity-60 hover:opacity-100 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Compact Secondary Controls Row on Mobile */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            {/* Sort selector */}
            <div className="relative flex-1 sm:flex-initial">
              <ArrowUpDown
                className="h-3.5 w-3.5 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                style={{ color: "var(--text-muted)" }}
              />
              <select
                value={sortMode}
                onChange={(e) => onSortModeChange(e.target.value as SortMode)}
                aria-label="Sort movies"
                className="w-full sm:w-auto appearance-none rounded-xl pl-8 pr-7 py-2 text-sm outline-none cursor-pointer"
                style={{
                  backgroundColor: "var(--bg-elevated)",
                  border: "1px solid var(--border-subtle)",
                  color: "var(--text-primary)",
                }}
              >
                <option value="custom">Custom Order</option>
                <option value="release_desc">Release Year (Newest)</option>
                <option value="release_asc">Release Year (Oldest)</option>
                <option value="tmdb_desc">TMDB Rating</option>
                <option value="imdb_desc">IMDb Rating</option>
                <option value="added_desc">Recently Added</option>
              </select>
              <ChevronDown
                className="h-3.5 w-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                style={{ color: "var(--text-muted)" }}
              />
            </div>

            {/* Filter toggle */}
            <button
              type="button"
              onClick={() => setShowFilters((prev) => !prev)}
              aria-expanded={showFilters}
              aria-label="Toggle filters"
              className="relative inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm transition-colors cursor-pointer shrink-0"
              style={{
                backgroundColor:
                  showFilters || hasActiveFilters
                    ? "var(--accent-soft)"
                    : "var(--bg-elevated)",
                color:
                  showFilters || hasActiveFilters
                    ? "var(--accent)"
                    : "var(--text-secondary)",
                border: "1px solid var(--border-subtle)",
              }}
            >
              <SlidersHorizontal className="h-4 w-4" />
              <span className="hidden sm:inline">Filters</span>
              {hasActiveFilters && (
                <span
                  className="h-1.5 w-1.5 rounded-full sm:hidden"
                  style={{ backgroundColor: "var(--accent)" }}
                />
              )}
            </button>

          {/* View Mode Toggle */}
          <div
            className="inline-flex p-1 rounded-xl"
            role="group"
            aria-label="View layout"
            style={{
              backgroundColor: "var(--bg-elevated)",
              border: "1px solid var(--border-subtle)",
            }}
          >
            <button
              type="button"
              onClick={() => onViewModeChange("grid")}
              aria-label="Poster grid view"
              title="Poster grid view"
              className="p-1.5 rounded-lg transition-colors cursor-pointer"
              style={
                viewMode === "grid"
                  ? {
                      backgroundColor: "var(--bg-surface-hover)",
                      color: "var(--text-primary)",
                    }
                  : { color: "var(--text-muted)" }
              }
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onViewModeChange("list")}
              aria-label="Compact list view"
              title="Compact list view"
              className="p-1.5 rounded-lg transition-colors cursor-pointer"
              style={
                viewMode === "list"
                  ? {
                      backgroundColor: "var(--bg-surface-hover)",
                      color: "var(--text-primary)",
                    }
                  : { color: "var(--text-muted)" }
              }
            >
              <List className="h-4 w-4" />
            </button>
          </div>

          {/* Preferences & Export/Import Menu */}
          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => setShowOptionsMenu((prev) => !prev)}
              aria-expanded={showOptionsMenu}
              aria-label="Display options and export"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl text-sm transition-colors cursor-pointer"
              style={{
                backgroundColor: "var(--bg-elevated)",
                color: "var(--text-secondary)",
                border: "1px solid var(--border-subtle)",
              }}
            >
              <span className="hidden sm:inline">Options</span>
              <span className="sm:hidden">More</span>
              <ChevronDown className="h-3.5 w-3.5" />
            </button>

            {showOptionsMenu && (
              <>
                <div
                  className="fixed inset-0 z-20"
                  onClick={() => setShowOptionsMenu(false)}
                />
                <div
                  className="absolute right-0 mt-2 w-64 rounded-2xl p-2 shadow-2xl z-30 animate-fade-slide space-y-1"
                  style={{
                    backgroundColor: "var(--bg-elevated)",
                    border: "1px solid var(--border-strong)",
                  }}
                >
                  <button
                    type="button"
                    onClick={onTogglePriorityNumbers}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs sm:text-sm hover:bg-white/5 transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <Hash className="h-4 w-4 opacity-70" />
                      <span>Priority numbers</span>
                    </span>
                    <span
                      className={`text-[11px] font-mono px-2 py-0.5 rounded-full ${
                        showPriorityNumbers
                          ? "bg-amber-500/20 text-amber-300"
                          : "bg-white/5 text-zinc-400"
                      }`}
                    >
                      {showPriorityNumbers ? "ON" : "OFF"}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={onToggleStrikethroughWatched}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs sm:text-sm hover:bg-white/5 transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <Strikethrough className="h-4 w-4 opacity-70" />
                      <span>Strikethrough watched</span>
                    </span>
                    <span
                      className={`text-[11px] font-mono px-2 py-0.5 rounded-full ${
                        strikethroughWatched
                          ? "bg-amber-500/20 text-amber-300"
                          : "bg-white/5 text-zinc-400"
                      }`}
                    >
                      {strikethroughWatched ? "ON" : "OFF"}
                    </span>
                  </button>

                  <div
                    className="my-1 border-t"
                    style={{ borderColor: "var(--border-subtle)" }}
                  />

                  <button
                    type="button"
                    onClick={() => {
                      onExportJson();
                      setShowOptionsMenu(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs sm:text-sm hover:bg-white/5 transition-colors cursor-pointer"
                  >
                    <Download className="h-4 w-4 opacity-70" />
                    <span>Export Watchlist (JSON)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onExportCsv();
                      setShowOptionsMenu(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs sm:text-sm hover:bg-white/5 transition-colors cursor-pointer"
                  >
                    <Download className="h-4 w-4 opacity-70" />
                    <span>Export Watchlist (CSV)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      fileInputRef.current?.click();
                      setShowOptionsMenu(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs sm:text-sm hover:bg-white/5 transition-colors cursor-pointer"
                  >
                    <Upload className="h-4 w-4 opacity-70" />
                    <span>Import Watchlist (JSON)</span>
                  </button>
                </div>
              </>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  onImportJsonFile(file);
                  e.target.value = "";
                }
              }}
            />
          </div>
          </div>
        </div>
      </div>

      {/* Expandable Filter Row */}
      {showFilters && (
        <div
          className="animate-fade-slide rounded-2xl p-3.5 grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3"
          style={{
            backgroundColor: "var(--bg-elevated)",
            border: "1px solid var(--border-subtle)",
          }}
        >
          <select
            value={selectedGenre}
            onChange={(e) => onGenreChange(e.target.value)}
            aria-label="Filter by genre"
            className="rounded-xl px-3 py-1.5 text-sm outline-none cursor-pointer"
            style={{
              backgroundColor: "var(--bg-surface)",
              border: "1px solid var(--border-subtle)",
              color: "var(--text-primary)",
            }}
          >
            <option value="all">All Genres</option>
            {availableGenres.map((genre) => (
              <option key={genre} value={genre}>
                {genre}
              </option>
            ))}
          </select>

          <select
            value={selectedDecade}
            onChange={(e) => onDecadeChange(e.target.value)}
            aria-label="Filter by decade"
            className="rounded-xl px-3 py-1.5 text-sm outline-none cursor-pointer"
            style={{
              backgroundColor: "var(--bg-surface)",
              border: "1px solid var(--border-subtle)",
              color: "var(--text-primary)",
            }}
          >
            <option value="all">All Decades</option>
            {availableDecades.map((decade) => (
              <option key={decade} value={decade}>
                {decade}
              </option>
            ))}
          </select>

          <select
            value={minRating}
            onChange={(e) => onMinRatingChange(e.target.value)}
            aria-label="Filter by minimum TMDB rating"
            className="rounded-xl px-3 py-1.5 text-sm outline-none cursor-pointer"
            style={{
              backgroundColor: "var(--bg-surface)",
              border: "1px solid var(--border-subtle)",
              color: "var(--text-primary)",
            }}
          >
            <option value="all">Any Rating</option>
            <option value="8">8.0+ Rating</option>
            <option value="7">7.0+ Rating</option>
            <option value="6">6.0+ Rating</option>
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="text-xs font-medium px-3 py-1.5 rounded-xl transition-colors hover:brightness-110 cursor-pointer ml-auto"
              style={{
                backgroundColor: "var(--bg-surface)",
                color: "var(--accent)",
              }}
            >
              Reset Filters
            </button>
          )}
        </div>
      )}
    </section>
  );
}
