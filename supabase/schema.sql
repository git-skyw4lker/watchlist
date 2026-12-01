-- ============================================================================
-- My Watchlist — Complete Supabase PostgreSQL Schema & RLS Setup
-- Run this entire script in the Supabase Dashboard -> SQL Editor -> New Query.
-- ============================================================================

-- 1. Enable UUID extension (usually enabled by default in Supabase)
create extension if not exists "pgcrypto";

-- 2. Create the movies table
create table if not exists public.movies (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  tmdb_id integer not null,
  imdb_id text,
  title text not null,
  original_title text,
  release_date text,
  poster_path text,
  overview text,
  genres jsonb not null default '[]'::jsonb,
  director text,
  runtime integer,
  tmdb_rating numeric(3, 1),
  imdb_rating numeric(3, 1),
  sort_order integer not null default 0,
  watched boolean not null default false,
  date_added timestamptz not null default now(),
  date_watched timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  -- Prevent duplicate movies for the same user
  constraint movies_user_tmdb_unique unique (user_id, tmdb_id)
);

-- 3. Indexes for fast filtering & custom ordering
create index if not exists movies_user_watched_sort_idx
  on public.movies (user_id, watched, sort_order asc, date_added desc);

create index if not exists movies_user_tmdb_idx
  on public.movies (user_id, tmdb_id);

-- 4. Automatic updated_at timestamp trigger
create or replace function public.handle_movies_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_movies_updated_at on public.movies;
create trigger set_movies_updated_at
  before update on public.movies
  for each row
  execute function public.handle_movies_updated_at();

-- 5. Enable Row Level Security (RLS) & Table Privileges
alter table public.movies enable row level security;

-- Ensure the authenticated role has table-level privileges (RLS policies enforce per-row ownership)
grant usage on schema public to authenticated;
grant select, insert, update, delete on table public.movies to authenticated;

-- Drop existing policies if re-running script
drop policy if exists "Users can view their own movies" on public.movies;
drop policy if exists "Users can insert their own movies" on public.movies;
drop policy if exists "Users can update their own movies" on public.movies;
drop policy if exists "Users can delete their own movies" on public.movies;

-- Strictly isolate every operation to the authenticated owner
create policy "Users can view their own movies"
  on public.movies
  for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Users can insert their own movies"
  on public.movies
  for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can update their own movies"
  on public.movies
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete their own movies"
  on public.movies
  for delete
  to authenticated
  using (auth.uid() = user_id);

-- 6. Atomic batch reorder RPC function (runs with caller's RLS permissions)
create or replace function public.reorder_movies(ordered_ids uuid[])
returns void
language plpgsql
security invoker
set search_path = public
as $$
declare
  idx integer;
  movie_uuid uuid;
begin
  if auth.uid() is null then
    raise exception 'Not authenticated';
  end if;

  if ordered_ids is null or array_length(ordered_ids, 1) is null then
    return;
  end if;

  for idx in 1 .. array_length(ordered_ids, 1) loop
    movie_uuid := ordered_ids[idx];
    update public.movies
      set sort_order = idx - 1
      where id = movie_uuid
        and user_id = auth.uid();
  end loop;
end;
$$;

grant execute on function public.reorder_movies(uuid[]) to authenticated;
