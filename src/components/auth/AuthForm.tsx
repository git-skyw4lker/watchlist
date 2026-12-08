"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Film, Loader2, Lock, Mail, Eye, EyeOff, ArrowRight } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function AuthForm({ initialError }: { initialError?: string }) {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(initialError ?? null);
  const [message, setMessage] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);

    if (!email.trim() || !password) {
      setError("Please enter both your email and password.");
      return;
    }

    if (mode === "signup" && password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();

      if (mode === "signin") {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

        if (signInError) {
          setError(signInError.message);
          return;
        }

        router.push("/");
        router.refresh();
      } else {
        const redirectTo = `${window.location.origin}/auth/callback`;
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: redirectTo,
          },
        });

        if (signUpError) {
          setError(signUpError.message);
          return;
        }

        if (data.session) {
          router.push("/");
          router.refresh();
        } else {
          setMessage(
            "Account created! Check your email inbox for a confirmation link, then sign in."
          );
          setMode("signin");
        }
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Authentication failed. Try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="w-full max-w-md rounded-2xl p-7 sm:p-9 shadow-2xl animate-fade-slide"
      style={{
        backgroundColor: "var(--bg-elevated)",
        border: "1px solid var(--border-subtle)",
      }}
    >
      <div className="flex flex-col items-center text-center mb-8">
        <div
          className="h-12 w-12 rounded-2xl flex items-center justify-center mb-4"
          style={{
            backgroundColor: "var(--accent-soft)",
            color: "var(--accent)",
          }}
        >
          <Film className="h-6 w-6" />
        </div>
        <h1 className="text-2xl font-semibold tracking-tight">
          LightPix Watchlist
        </h1>
        <p className="text-sm mt-1" style={{ color: "var(--text-secondary)" }}>
          Your personal cinema queue &amp; film journal
        </p>
      </div>

      {/* Mode Switcher */}
      <div
        className="grid grid-cols-2 p-1 rounded-xl mb-6"
        style={{
          backgroundColor: "var(--bg-surface)",
          border: "1px solid var(--border-subtle)",
        }}
      >
        <button
          type="button"
          onClick={() => {
            setMode("signin");
            setError(null);
            setMessage(null);
          }}
          className={`py-2 text-sm font-medium rounded-lg transition-all cursor-pointer ${
            mode === "signin" ? "shadow-sm" : "opacity-70 hover:opacity-100"
          }`}
          style={
            mode === "signin"
              ? {
                  backgroundColor: "var(--bg-elevated)",
                  color: "var(--text-primary)",
                }
              : { color: "var(--text-secondary)" }
          }
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("signup");
            setError(null);
            setMessage(null);
          }}
          className={`py-2 text-sm font-medium rounded-lg transition-all cursor-pointer ${
            mode === "signup" ? "shadow-sm" : "opacity-70 hover:opacity-100"
          }`}
          style={
            mode === "signup"
              ? {
                  backgroundColor: "var(--bg-elevated)",
                  color: "var(--text-primary)",
                }
              : { color: "var(--text-secondary)" }
          }
        >
          Create Account
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-5 rounded-xl px-4 py-3 text-sm"
          style={{
            backgroundColor: "var(--danger-soft)",
            color: "var(--danger)",
            border: "1px solid rgba(248, 113, 113, 0.25)",
          }}
        >
          {error}
        </div>
      )}

      {message && (
        <div
          role="status"
          className="mb-5 rounded-xl px-4 py-3 text-sm"
          style={{
            backgroundColor: "var(--success-soft)",
            color: "var(--success)",
            border: "1px solid rgba(52, 211, 153, 0.25)",
          }}
        >
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="auth-email"
            className="block text-xs font-medium uppercase tracking-wider mb-2"
            style={{ color: "var(--text-secondary)" }}
          >
            Email
          </label>
          <div className="relative">
            <Mail
              className="h-4 w-4 absolute left-3.5 top-1/2 -translate-y-1/2"
              style={{ color: "var(--text-muted)" }}
            />
            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl pl-10 pr-4 py-2.5 text-sm outline-none transition-colors focus:ring-2 focus:ring-amber-400/40"
              style={{
                backgroundColor: "var(--bg-surface)",
                border: "1px solid var(--border-subtle)",
                color: "var(--text-primary)",
              }}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="auth-password"
            className="block text-xs font-medium uppercase tracking-wider mb-2"
            style={{ color: "var(--text-secondary)" }}
          >
            Password
          </label>
          <div className="relative">
            <Lock
              className="h-4 w-4 absolute left-3.5 top-1/2 -translate-y-1/2"
              style={{ color: "var(--text-muted)" }}
            />
            <input
              id="auth-password"
              type={showPassword ? "text" : "password"}
              autoComplete={
                mode === "signin" ? "current-password" : "new-password"
              }
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={
                mode === "signin" ? "Enter your password" : "Minimum 6 characters"
              }
              className="w-full rounded-xl pl-10 pr-10 py-2.5 text-sm outline-none transition-colors focus:ring-2 focus:ring-amber-400/40"
              style={{
                backgroundColor: "var(--bg-surface)",
                border: "1px solid var(--border-subtle)",
                color: "var(--text-primary)",
              }}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md opacity-60 hover:opacity-100 transition-opacity cursor-pointer"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full mt-2 rounded-xl py-2.5 px-4 text-sm font-semibold flex items-center justify-center gap-2 transition-all hover:brightness-105 active:scale-[0.99] disabled:opacity-60 cursor-pointer"
          style={{
            backgroundColor: "var(--accent)",
            color: "var(--accent-text)",
          }}
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>
                {mode === "signin" ? "Signing in..." : "Creating account..."}
              </span>
            </>
          ) : (
            <>
              <span>{mode === "signin" ? "Sign In" : "Create Account"}</span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>
    </div>
  );
}
