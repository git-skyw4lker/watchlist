import { Film, KeyRound, Database, Terminal } from "lucide-react";

interface SetupNoticeProps {
  supabaseConfigured: boolean;
  tmdbConfigured: boolean;
}

export function SetupNotice({
  supabaseConfigured,
  tmdbConfigured,
}: SetupNoticeProps) {
  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <div
        className="w-full max-w-2xl rounded-2xl p-8 md:p-10 shadow-2xl"
        style={{
          backgroundColor: "var(--bg-elevated)",
          border: "1px solid var(--border-subtle)",
        }}
      >
        <div className="flex items-center gap-3 mb-6">
          <div
            className="h-11 w-11 rounded-xl flex items-center justify-center"
            style={{
              backgroundColor: "var(--accent-soft)",
              color: "var(--accent)",
            }}
          >
            <Film className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              LightPix Watchlist
            </h1>
            <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
              Configuration required before connecting your personal cinema queue
            </p>
          </div>
        </div>

        <p
          className="text-sm leading-relaxed mb-6"
          style={{ color: "var(--text-secondary)" }}
        >
          Your application is built and ready, but one or more external service
          credentials have not been added to{" "}
          <code className="px-1.5 py-0.5 rounded bg-white/10 font-mono text-xs">
            .env.local
          </code>{" "}
          yet.
        </p>

        <div className="space-y-3 mb-7">
          <div
            className="flex items-start gap-3 p-4 rounded-xl"
            style={{
              backgroundColor: "var(--bg-surface)",
              border: "1px solid var(--border-subtle)",
            }}
          >
            <Database className="h-5 w-5 mt-0.5 shrink-0 text-amber-400" />
            <div className="text-sm">
              <div className="flex items-center gap-2 font-medium">
                <span>Supabase Database & Auth</span>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full ${
                    supabaseConfigured
                      ? "bg-emerald-500/15 text-emerald-400"
                      : "bg-amber-500/15 text-amber-300"
                  }`}
                >
                  {supabaseConfigured ? "Connected" : "Missing keys"}
                </span>
              </div>
              <p className="mt-1" style={{ color: "var(--text-secondary)" }}>
                Add{" "}
                <code className="font-mono text-xs">
                  NEXT_PUBLIC_SUPABASE_URL
                </code>{" "}
                and{" "}
                <code className="font-mono text-xs">
                  NEXT_PUBLIC_SUPABASE_ANON_KEY
                </code>
                , then run{" "}
                <code className="font-mono text-xs">supabase/schema.sql</code>{" "}
                in your Supabase SQL Editor.
              </p>
            </div>
          </div>

          <div
            className="flex items-start gap-3 p-4 rounded-xl"
            style={{
              backgroundColor: "var(--bg-surface)",
              border: "1px solid var(--border-subtle)",
            }}
          >
            <KeyRound className="h-5 w-5 mt-0.5 shrink-0 text-amber-400" />
            <div className="text-sm">
              <div className="flex items-center gap-2 font-medium">
                <span>TMDB Movie API</span>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full ${
                    tmdbConfigured
                      ? "bg-emerald-500/15 text-emerald-400"
                      : "bg-amber-500/15 text-amber-300"
                  }`}
                >
                  {tmdbConfigured ? "Configured" : "Missing key"}
                </span>
              </div>
              <p className="mt-1" style={{ color: "var(--text-secondary)" }}>
                Add{" "}
                <code className="font-mono text-xs">
                  TMDB_READ_ACCESS_TOKEN
                </code>{" "}
                (or <code className="font-mono text-xs">TMDB_API_KEY</code>) to
                enable movie search, posters, directors, and IMDb links.
              </p>
            </div>
          </div>
        </div>

        <div
          className="rounded-xl p-4 text-xs font-mono space-y-1.5"
          style={{
            backgroundColor: "var(--bg-primary)",
            border: "1px solid var(--border-subtle)",
            color: "var(--text-secondary)",
          }}
        >
          <div className="flex items-center gap-2 text-amber-400 mb-1">
            <Terminal className="h-3.5 w-3.5" />
            <span>Quick Start</span>
          </div>
          <div>1. Copy .env.example to .env.local</div>
          <div>2. Paste your Supabase &amp; TMDB keys into .env.local</div>
          <div>3. Run supabase/schema.sql inside Supabase SQL Editor</div>
          <div>4. Restart npm run dev</div>
        </div>
      </div>
    </main>
  );
}
