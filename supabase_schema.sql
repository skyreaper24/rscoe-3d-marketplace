-- =========================================================
-- RSCOE COLLEGE MARKETPLACE — REAL-TIME SUPABASE SCHEMA
-- Run this once in: Supabase Dashboard -> SQL Editor -> New Query
-- =========================================================

-- 1. STUDENT PROFILES (with sign-in tracking)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  branch text not null default 'Computer',
  year text not null default 'SE',
  email text not null,
  last_sign_in_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

alter table public.profiles add column if not exists last_sign_in_at timestamptz not null default now();
alter table public.profiles enable row level security;

drop policy if exists "Profiles are viewable by everyone" on public.profiles;
create policy "Profiles are viewable by everyone"
  on public.profiles for select using (true);

drop policy if exists "Users can insert their own profile" on public.profiles;
create policy "Users can insert their own profile"
  on public.profiles for insert with check (auth.uid() = id);

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
  on public.profiles for update using (auth.uid() = id);

-- Auto-create profile row on every new auth.users registration
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, branch, year, email, last_sign_in_at)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'branch', 'Computer'),
    coalesce(new.raw_user_meta_data->>'year', 'SE'),
    new.email,
    now()
  )
  on conflict (id) do update set
    full_name = excluded.full_name,
    branch = excluded.branch,
    year = excluded.year,
    email = excluded.email,
    last_sign_in_at = now();
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. CAMPUS LISTINGS (with real-time status & buyer tracking)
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
  status text not null default 'available' check (status in ('available', 'reserved', 'sold', 'exchanged')),
  buyer_id uuid references auth.users(id) on delete set null,
  buyer_name text default '',
  sold_at bigint,
  created_at bigint not null
);

alter table public.listings add column if not exists status text not null default 'available';
alter table public.listings add column if not exists buyer_id uuid references auth.users(id) on delete set null;
alter table public.listings add column if not exists buyer_name text default '';
alter table public.listings add column if not exists sold_at bigint;

alter table public.listings enable row level security;

drop policy if exists "Listings are publicly readable" on public.listings;
create policy "Listings are publicly readable"
  on public.listings for select using (true);

drop policy if exists "Authenticated students can post listings" on public.listings;
create policy "Authenticated students can post listings"
  on public.listings for insert with check (auth.role() = 'authenticated');

drop policy if exists "Sellers can update their own listings" on public.listings;
create policy "Sellers can update their own listings"
  on public.listings for update using (auth.uid() = user_id);

drop policy if exists "Sellers can delete their own listings" on public.listings;
create policy "Sellers can delete their own listings"
  on public.listings for delete using (auth.uid() = user_id);

-- 3. REAL-TIME BUY / SELL / EXCHANGE TRANSACTIONS
create table if not exists public.transactions (
  id text primary key,
  listing_id text not null,
  listing_title text not null,
  deal_type text not null check (deal_type in ('buy', 'exchange')),
  amount integer not null default 0,
  swap_offer text default '',
  buyer_id uuid references auth.users(id) on delete set null,
  buyer_name text not null,
  buyer_email text default '',
  seller_id uuid references auth.users(id) on delete set null,
  seller_name text not null,
  pickup_spot text not null default '',
  status text not null default 'confirmed' check (status in ('confirmed', 'completed', 'cancelled')),
  created_at bigint not null
);

alter table public.transactions enable row level security;

drop policy if exists "Participants can view their transactions" on public.transactions;
create policy "Participants can view their transactions"
  on public.transactions for select
  using (auth.uid() = buyer_id or auth.uid() = seller_id);

drop policy if exists "Authenticated students can create transactions" on public.transactions;
create policy "Authenticated students can create transactions"
  on public.transactions for insert
  with check (auth.role() = 'authenticated' and auth.uid() = buyer_id);

-- 4. SAVED BOOKMARKS
create table if not exists public.saved_items (
  id bigserial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  listing_id text not null,
  created_at timestamptz not null default now(),
  unique (user_id, listing_id)
);

alter table public.saved_items enable row level security;

drop policy if exists "Students view own bookmarks" on public.saved_items;
create policy "Students view own bookmarks"
  on public.saved_items for select using (auth.uid() = user_id);

drop policy if exists "Students add own bookmarks" on public.saved_items;
create policy "Students add own bookmarks"
  on public.saved_items for insert with check (auth.uid() = user_id);

drop policy if exists "Students remove own bookmarks" on public.saved_items;
create policy "Students remove own bookmarks"
  on public.saved_items for delete using (auth.uid() = user_id);

-- 5. DIRECT PICKUP OFFERS / INQUIRIES (readable by sender AND seller)
create table if not exists public.inquiries (
  id text primary key,
  listing_id text not null,
  listing_title text not null,
  sender_id uuid references auth.users(id) on delete set null,
  sender_name text not null,
  seller_id uuid references auth.users(id) on delete set null,
  message text not null,
  created_at bigint not null
);

alter table public.inquiries add column if not exists seller_id uuid references auth.users(id) on delete set null;
alter table public.inquiries enable row level security;

drop policy if exists "Authenticated students can view own inquiries" on public.inquiries;
create policy "Authenticated students can view own inquiries"
  on public.inquiries for select
  using (auth.uid() = sender_id or auth.uid() = seller_id);

drop policy if exists "Students can send pickup offers" on public.inquiries;
create policy "Students can send pickup offers"
  on public.inquiries for insert with check (auth.role() = 'authenticated');

-- 6. REAL-TIME ACTIVITY LOG (registrations, sign-ins, listings, buys & sells)
create table if not exists public.activity_log (
  id text primary key,
  event_type text not null check (event_type in ('register', 'sign_in', 'list_item', 'buy_item', 'exchange_item', 'mark_sold', 'relist_item', 'offer_sent')),
  actor_id uuid references auth.users(id) on delete set null,
  actor_name text not null,
  summary text not null,
  listing_id text default '',
  created_at bigint not null
);

alter table public.activity_log enable row level security;

drop policy if exists "Activity log is readable by everyone" on public.activity_log;
create policy "Activity log is readable by everyone"
  on public.activity_log for select using (true);

drop policy if exists "Authenticated users can append activity" on public.activity_log;
create policy "Authenticated users can append activity"
  on public.activity_log for insert with check (auth.role() = 'authenticated');

-- 7. ATOMIC BUY / EXCHANGE RPC (prevents double-buying & updates listing + transaction + log in one txn)
create or replace function public.complete_marketplace_order(
  p_tx_id text,
  p_listing_id text,
  p_deal_type text,
  p_swap_offer text default '',
  p_buyer_name text default 'RSCOE Student',
  p_buyer_email text default '',
  p_now_ms bigint default null
)
returns jsonb
language plpgsql
security definer set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_now bigint := coalesce(p_now_ms, (extract(epoch from now()) * 1000)::bigint);
  v_listing record;
  v_new_status text;
  v_event_type text;
begin
  if v_uid is null then
    raise exception 'Please sign in to buy or exchange items.';
  end if;

  if p_deal_type not in ('buy', 'exchange') then
    raise exception 'Invalid deal type.';
  end if;

  select * into v_listing from public.listings where id = p_listing_id for update;
  if not found then
    raise exception 'Listing not found in database.';
  end if;

  if v_listing.status <> 'available' then
    raise exception 'This item has already been claimed (%).', v_listing.status;
  end if;

  if v_listing.user_id is not null and v_listing.user_id = v_uid then
    raise exception 'You cannot buy your own listing.';
  end if;

  v_new_status := case when p_deal_type = 'exchange' then 'exchanged' else 'sold' end;
  v_event_type := case when p_deal_type = 'exchange' then 'exchange_item' else 'buy_item' end;

  update public.listings
     set status = v_new_status,
         buyer_id = v_uid,
         buyer_name = p_buyer_name,
         sold_at = v_now
   where id = p_listing_id;

  insert into public.transactions (
    id, listing_id, listing_title, deal_type, amount, swap_offer,
    buyer_id, buyer_name, buyer_email, seller_id, seller_name, pickup_spot, status, created_at
  ) values (
    p_tx_id, v_listing.id, v_listing.title, p_deal_type,
    case when p_deal_type = 'exchange' then 0 else v_listing.price end,
    coalesce(p_swap_offer, ''),
    v_uid, p_buyer_name, coalesce(p_buyer_email, ''),
    v_listing.user_id, v_listing.seller, v_listing.pickup, 'confirmed', v_now
  );

  insert into public.activity_log (id, event_type, actor_id, actor_name, summary, listing_id, created_at)
  values (
    'act-' || p_tx_id,
    v_event_type,
    v_uid,
    p_buyer_name,
    case when p_deal_type = 'exchange'
      then p_buyer_name || ' exchanged for "' || v_listing.title || '"'
      else p_buyer_name || ' bought "' || v_listing.title || '" for ₹' || v_listing.price
    end,
    v_listing.id,
    v_now
  );

  return jsonb_build_object(
    'tx_id', p_tx_id,
    'listing_id', v_listing.id,
    'status', v_new_status,
    'amount', case when p_deal_type = 'exchange' then 0 else v_listing.price end,
    'created_at', v_now
  );
end;
$$;

grant execute on function public.complete_marketplace_order(text, text, text, text, text, text, bigint) to authenticated;

-- 8. ENABLE SUPABASE REALTIME WEBSOCKETS FOR ALL LIVE TABLES
do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'listings') then
    alter publication supabase_realtime add table public.listings;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'transactions') then
    alter publication supabase_realtime add table public.transactions;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'inquiries') then
    alter publication supabase_realtime add table public.inquiries;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'activity_log') then
    alter publication supabase_realtime add table public.activity_log;
  end if;
end $$;
