import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { isSupabaseConfigured, isTmdbConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { AuthForm } from "@/components/auth/AuthForm";
import { SetupNotice } from "@/components/watchlist/SetupNotice";

async function LoginContent({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  if (!isSupabaseConfigured()) {
    return (
      <SetupNotice
        supabaseConfigured={false}
        tmdbConfigured={isTmdbConfigured()}
      />
    );
  }

  await connection();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect("/");
  }

  const params = await searchParams;
  const initialError =
    params.error === "auth_callback_failed"
      ? "Email confirmation link expired or could not be verified. Please try signing in again."
      : undefined;

  return (
    <main className="min-h-screen flex items-center justify-center p-4 sm:p-6">
      <AuthForm initialError={initialError} />
    </main>
  );
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen flex items-center justify-center">
          <div className="h-8 w-8 rounded-full border-2 border-amber-400 border-t-transparent animate-spin" />
        </main>
      }
    >
      <LoginContent searchParams={searchParams} />
    </Suspense>
  );
}
