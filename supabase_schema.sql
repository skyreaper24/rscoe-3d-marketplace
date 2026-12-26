-- =========================================================
-- RSCOE COLLEGE MARKETPLACE — SUPABASE POSTGRESQL SCHEMA
-- Run this once in: Supabase Dashboard -> SQL Editor -> New Query
-- =========================================================

-- 1. STUDENT PROFILES
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  branch text not null default 'Computer',
  year text not null default 'SE',
  email text not null,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Profiles are viewable by everyone"
  on public.profiles for select using (true);

create policy "Users can insert their own profile"
  on public.profiles for insert with check (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update using (auth.uid() = id);

-- 2. CAMPUS LISTINGS
create table if not exists public.listings (
  id text primary key,
  user_id uuid references auth.users(id) on delete set null,
  title text not null,
  category text not null,
  mode text not null check (mode in ('sale', 'exchange', 'both')),
  price integer not null default 0,
  swap_for text default '',
  condition text not null default 'Good',
  pickup text not null,
  seller text not null,
  contact text not null,
  description text not null,
  image text not null,
  created_at bigint not null
);

alter table public.listings enable row level security;

create policy "Listings are publicly readable"
  on public.listings for select using (true);

create policy "Authenticated students can post listings"
  on public.listings for insert with check (auth.role() = 'authenticated');

create policy "Sellers can delete their own listings"
  on public.listings for delete using (auth.uid() = user_id);

-- 3. SAVED BOOKMARKS
create table if not exists public.saved_items (
  id bigserial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  listing_id text not null,
  created_at timestamptz not null default now(),
  unique (user_id, listing_id)
);

alter table public.saved_items enable row level security;

create policy "Students view own bookmarks"
  on public.saved_items for select using (auth.uid() = user_id);

create policy "Students add own bookmarks"
  on public.saved_items for insert with check (auth.uid() = user_id);

create policy "Students remove own bookmarks"
  on public.saved_items for delete using (auth.uid() = user_id);

-- 4. DIRECT PICKUP OFFERS / INQUIRIES
create table if not exists public.inquiries (
  id text primary key,
  listing_id text not null,
  listing_title text not null,
  sender_id uuid references auth.users(id) on delete set null,
  sender_name text not null,
  message text not null,
  created_at bigint not null
);

alter table public.inquiries enable row level security;

create policy "Authenticated students can view own inquiries"
  on public.inquiries for select using (auth.uid() = sender_id);

create policy "Students can send pickup offers"
  on public.inquiries for insert with check (auth.role() = 'authenticated');
