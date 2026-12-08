"use client";

import {
  Film,
  Plus,
  Shuffle,
  Sun,
  Moon,
  LogOut,
  Loader2,
  Check,
} from "lucide-react";

interface HeaderBarProps {
  userEmail: string | null;
  toWatchCount: number;
  watchedCount: number;
  totalCount: number;
  isSaving: boolean;
  theme: "dark" | "light";
  onToggleTheme: () => void;
  onOpenAddModal: () => void;
  onPickRandom: () => void;
  onSignOut: () => void;
}

export function HeaderBar({
  userEmail,
  toWatchCount,
  watchedCount,
  totalCount,
  isSaving,
  theme,
  onToggleTheme,
  onOpenAddModal,
  onPickRandom,
  onSignOut,
}: HeaderBarProps) {
  const watchedPercent =
    totalCount > 0 ? Math.round((watchedCount / totalCount) * 100) : 0;

  return (
    <header
      className="sticky top-0 z-30 backdrop-blur-xl transition-colors"
      style={{
        backgroundColor: "var(--bg-glass)",
        borderBottom: "1px solid var(--border-subtle)",
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          {/* Brand + Subtitle */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div
                className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: "var(--accent-soft)",
                  color: "var(--accent)",
                }}
              >
                <Film className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="text-lg sm:text-2xl font-semibold tracking-tight leading-none truncate">
                    LightPix Watchlist
                  </h1>
                  <span
                    className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full transition-opacity shrink-0"
                    style={{
                      backgroundColor: "var(--bg-surface)",
                      color: isSaving ? "var(--accent)" : "var(--text-muted)",
                    }}
                  >
                    {isSaving ? (
                      <>
                        <Loader2 className="h-3 w-3 animate-spin" />
                        <span className="hidden xs:inline">Saving</span>
                      </>
                    ) : (
                      <>
                        <Check className="h-3 w-3 text-emerald-400" />
                        <span className="hidden xs:inline">Synced</span>
                      </>
                    )}
                  </span>
                </div>
                <p
                  className="hidden sm:block text-xs sm:text-sm mt-1"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Your personal cinema queue
                </p>
              </div>
            </div>

            {/* Mobile quick actions */}
            <div className="flex items-center gap-1.5 md:hidden shrink-0">
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
                className="p-2 rounded-xl transition-colors cursor-pointer"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  color: "var(--text-secondary)",
                }}
              >
                {theme === "dark" ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
              </button>
              <button
                type="button"
                onClick={onSignOut}
                aria-label="Sign out"
                className="p-2 rounded-xl transition-colors cursor-pointer"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  color: "var(--text-secondary)",
                }}
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Right Action Cluster */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={onOpenAddModal}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl text-sm font-semibold shadow-sm transition-all hover:brightness-105 active:scale-[0.98] cursor-pointer"
              style={{
                backgroundColor: "var(--accent)",
                color: "var(--accent-text)",
              }}
            >
              <Plus className="h-4 w-4 stroke-[2.5]" />
              <span>Add Movie</span>
            </button>

            <button
              type="button"
              onClick={onPickRandom}
              disabled={toWatchCount === 0}
              title="Pick a random movie from your To Watch queue"
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-3 sm:px-3.5 py-2 sm:py-2.5 rounded-xl text-sm font-medium transition-all hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              style={{
                backgroundColor: "var(--bg-surface)",
                color: "var(--text-primary)",
                border: "1px solid var(--border-subtle)",
              }}
            >
              <Shuffle className="h-4 w-4" style={{ color: "var(--accent)" }} />
              <span>Surprise Me</span>
            </button>

            <div className="hidden md:flex items-center gap-2 pl-1">
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
                title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
                className="p-2.5 rounded-xl transition-colors hover:brightness-110 cursor-pointer"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  color: "var(--text-secondary)",
                  border: "1px solid var(--border-subtle)",
                }}
              >
                {theme === "dark" ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
              </button>

              {userEmail && (
                <span
                  className="hidden lg:inline-block text-xs px-3 py-2 rounded-xl max-w-[180px] truncate"
                  title={userEmail}
                  style={{
                    backgroundColor: "var(--bg-surface)",
                    color: "var(--text-secondary)",
                  }}
                >
                  {userEmail}
                </span>
              )}

              <button
                type="button"
                onClick={onSignOut}
                title="Sign out"
                className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-medium transition-colors hover:brightness-110 cursor-pointer"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  color: "var(--text-secondary)",
                  border: "1px solid var(--border-subtle)",
                }}
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>

        {/* Minimal Stats + Progress Row */}
        <div className="mt-3 sm:mt-4 pt-2.5 sm:pt-3 flex items-center justify-between gap-3 border-t border-white/[0.05]">
          <div className="flex items-center gap-3 sm:gap-4 text-xs sm:text-sm">
            <div className="flex items-center gap-1.5">
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: "var(--accent)" }}
              />
              <span style={{ color: "var(--text-secondary)" }}>To Watch:</span>
              <span className="font-mono font-semibold">{toWatchCount}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="inline-block h-2 w-2 rounded-full bg-emerald-400" />
              <span style={{ color: "var(--text-secondary)" }}>Watched:</span>
              <span className="font-mono font-semibold">{watchedCount}</span>
            </div>
            <div className="hidden sm:flex items-center gap-1.5">
              <span style={{ color: "var(--text-muted)" }}>Total:</span>
              <span
                className="font-mono font-medium"
                style={{ color: "var(--text-secondary)" }}
              >
                {totalCount}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3 w-32 sm:w-64 shrink-0">
            <div
              className="flex-1 h-1.5 rounded-full overflow-hidden"
              style={{ backgroundColor: "var(--bg-surface)" }}
            >
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${watchedPercent}%`,
                  backgroundColor: "var(--accent)",
                }}
              />
            </div>
            <span
              className="text-[11px] sm:text-xs font-mono tabular-nums shrink-0"
              style={{ color: "var(--text-muted)" }}
            >
              {watchedPercent}%<span className="hidden sm:inline"> watched</span>
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
