export function WatchlistSkeleton() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Skeleton Header */}
      <header
        className="sticky top-0 z-30 backdrop-blur-xl"
        style={{
          backgroundColor: "var(--bg-glass)",
          borderBottom: "1px solid var(--border-subtle)",
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 sm:py-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div
                className="h-10 w-10 rounded-xl animate-pulse shrink-0"
                style={{ backgroundColor: "var(--bg-surface)" }}
              />
              <div className="space-y-2">
                <div
                  className="h-5 w-32 rounded-lg animate-pulse"
                  style={{ backgroundColor: "var(--bg-surface)" }}
                />
                <div
                  className="hidden sm:block h-3.5 w-44 rounded-md animate-pulse"
                  style={{ backgroundColor: "var(--bg-surface)" }}
                />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div
                className="h-10 w-28 rounded-xl animate-pulse"
                style={{ backgroundColor: "var(--bg-surface)" }}
              />
              <div
                className="hidden sm:block h-10 w-28 rounded-xl animate-pulse"
                style={{ backgroundColor: "var(--bg-surface)" }}
              />
            </div>
          </div>
        </div>
      </header>

      {/* Skeleton Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Skeleton Toolbar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-6">
          <div
            className="h-10 w-full sm:w-80 rounded-xl animate-pulse"
            style={{ backgroundColor: "var(--bg-elevated)" }}
          />
          <div className="flex items-center gap-2">
            <div
              className="h-10 flex-1 sm:w-56 rounded-xl animate-pulse"
              style={{ backgroundColor: "var(--bg-elevated)" }}
            />
            <div
              className="h-10 w-24 rounded-xl animate-pulse"
              style={{ backgroundColor: "var(--bg-elevated)" }}
            />
          </div>
        </div>

        {/* Skeleton Poster Grid */}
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
                <div className="flex items-center gap-1.5 pt-1">
                  <div
                    className="h-7 flex-1 rounded-xl animate-pulse"
                    style={{ backgroundColor: "var(--bg-surface)" }}
                  />
                  <div
                    className="h-7 w-7 rounded-xl animate-pulse"
                    style={{ backgroundColor: "var(--bg-surface)" }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
