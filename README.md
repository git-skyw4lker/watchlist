# My Watchlist — Your Personal Cinema Queue

A dark-first, minimal, personal movie watchlist and film journal built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Supabase**, **TMDB API**, and **dnd-kit**.

## Features

- **Real Persistence & Auth**: Personal accounts via Supabase Auth, PostgreSQL persistence, and strict Row Level Security (RLS) so only you can view or edit your movies.
- **TMDB Movie Search**: Debounced live search with posters, release years, overviews, directors, runtimes, genres, TMDB ratings, IMDb links, and optional live IMDb ratings (via OMDb).
- **Duplicate Protection**: Enforced both in the UI and with a PostgreSQL unique constraint `(user_id, tmdb_id)`.
- **Custom Drag-and-Drop Ordering**: Drag movies in Poster Grid or Compact List view across any position (`15 → 1` or `1 → 15`) on desktop or mobile, automatically saved to `sort_order` in Supabase.
- **Watched Film Journal**: Mark movies as watched (with watch date recorded and one-click Undo toast), view history in the Watched tab, optionally strikethrough watched titles, or mark unwatched.
- **Filtering, Sorting & Extras**: Filter by genre, decade, or rating; sort by Custom Order, Release Year, TMDB/IMDb Rating, or Recently Added; pick a random movie (`Surprise Me`); toggle Dark/Light theme; export to CSV/JSON and import from JSON.

---

## Step-by-Step Setup Guide

### 1. Get Your Supabase Credentials & Create the Database

1. Create a free account and project at [supabase.com](https://supabase.com).
2. In your Supabase Dashboard, open **SQL Editor** → **New query**.
3. Open [`supabase/schema.sql`](./supabase/schema.sql) from this repository, copy its entire contents, paste into the SQL Editor, and click **Run**.
   - This creates the `public.movies` table, unique constraint, indexes, `updated_at` trigger, `reorder_movies` RPC, and strict RLS policies.
4. Go to **Project Settings** → **API** (or **Data API** / **API Keys**).
   - Copy your **Project URL** (`https://xxxxx.supabase.co`).
   - Copy your **anon public** key.
5. (Optional for instant testing without waiting for email confirmation) In **Authentication** → **Providers** → **Email**, you can toggle **Confirm email** off during personal development, or keep it on and confirm your signup email.

### 2. Get Your TMDB API Credentials

1. Create a free account at [themoviedb.org](https://www.themoviedb.org/).
2. Go to **Settings** → **API** ([themoviedb.org/settings/api](https://www.themoviedb.org/settings/api)) and request an API key (choose Developer / personal use).
3. Copy your **API Read Access Token** (recommended) or your **API Key (v3 auth)**.

### 3. (Optional) Get an OMDb API Key for IMDb Ratings

- TMDB provides official IMDb IDs (`imdb_id`) for direct IMDb links out of the box.
- If you also want numeric **IMDb ratings** displayed alongside TMDB ratings, request a free API key at [omdbapi.com/apikey.aspx](https://www.omdbapi.com/apikey.aspx).
- If omitted, IMDb ratings stay blank and IMDb links still work.

### 4. Configure Environment Variables Locally

1. Copy `.env.example` to `.env.local` in the project root:
   ```bash
   cp .env.example .env.local
   ```
2. Paste your credentials into `.env.local`:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-public-key
   TMDB_READ_ACCESS_TOKEN=your-tmdb-read-access-token
   OMDB_API_KEY=optional-omdb-api-key
   ```
   > **Security note:** Never paste `SUPABASE_SERVICE_ROLE_KEY` into client code or commit `.env.local`.

### 5. Run Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser, create your account, and start building your cinema queue.

---

## Deploying to Vercel

1. Push this repository to **GitHub** (`.env.local` is ignored automatically via `.gitignore`).
2. Sign in to [vercel.com](https://vercel.com) with GitHub and click **Add New → Project**.
3. Select your `watchlist` repository.
4. Under **Environment Variables**, add:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `TMDB_READ_ACCESS_TOKEN` (or `TMDB_API_KEY`)
   - `OMDB_API_KEY` (optional)
5. Click **Deploy**.
6. Once deployed, copy your live `https://your-app.vercel.app` URL and add it to **Supabase Dashboard → Authentication → URL Configuration**:
   - **Site URL**: `https://your-app.vercel.app`
   - **Redirect URLs**: `https://your-app.vercel.app/auth/callback`
