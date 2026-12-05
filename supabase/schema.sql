-- PQU database schema. Run once in a new Supabase project (SQL Editor).
-- The API server uses the service-role key and bypasses row level security;
-- the browser may only read its own profile.

create table public.spotify_profile (
  id uuid primary key references auth.users (id) on delete cascade,
  user_name text not null unique,
  display_name text,
  email text,
  profile_image_url text,
  current_streak integer not null default 0,
  best_streak integer not null default 0,
  last_activity_date date,
  last_name_change timestamptz,
  created_at timestamptz not null default now()
);

create table public.spotify_songs (
  uniq_id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.spotify_profile (id) on delete cascade,
  user_name text not null,
  song_id text not null,
  song_name text not null,
  artist text not null,
  img_url text,
  "time" time,
  comment text not null default '' check (char_length(comment) <= 500),
  "isAnonim" boolean not null default false,
  likes integer not null default 0,
  dislikes integer not null default 0,
  created_at timestamptz not null default now()
);
create index spotify_songs_user_id_idx on public.spotify_songs (user_id);
create index spotify_songs_song_id_idx on public.spotify_songs (song_id);

create table public.comment_reactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.spotify_profile (id) on delete cascade,
  comment_id uuid not null references public.spotify_songs (uniq_id) on delete cascade,
  reaction_type text not null check (reaction_type in ('like', 'dislike')),
  created_at timestamptz not null default now(),
  unique (user_id, comment_id)
);
create index comment_reactions_comment_id_idx on public.comment_reactions (comment_id);

create table public.spotify_user_follows (
  id uuid primary key default gen_random_uuid(),
  follower_id uuid not null references public.spotify_profile (id) on delete cascade,
  following_id uuid not null references public.spotify_profile (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (follower_id, following_id),
  check (follower_id <> following_id)
);
create index spotify_user_follows_following_id_idx on public.spotify_user_follows (following_id);

alter table public.spotify_profile enable row level security;
alter table public.spotify_songs enable row level security;
alter table public.comment_reactions enable row level security;
alter table public.spotify_user_follows enable row level security;

create policy "Read own profile" on public.spotify_profile
  for select to authenticated using (auth.uid() = id);

-- Create the profile when someone signs up.
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  name text := coalesce(nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''), 'user_' || left(new.id::text, 8));
begin
  insert into public.spotify_profile (id, user_name, email) values (new.id, name, new.email);
  return new;
end;
$$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Lets the sign-up form check a name without exposing the profile table.
create function public.username_available(name text) returns boolean
language sql security definer stable set search_path = '' as $$
  select not exists (select 1 from public.spotify_profile where user_name = name);
$$;
revoke execute on function public.username_available(text) from public;
grant execute on function public.username_available(text) to anon, authenticated;
