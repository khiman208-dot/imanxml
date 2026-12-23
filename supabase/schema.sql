-- IMANNNXML Store Database Schema
-- Run in Supabase Postgres

create extension if not exists pgcrypto;

-- 1. Katalog Akun MLBB
create table if not exists public.accounts (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  title text not null,
  price integer not null check (price >= 0),
  discount_percent integer not null default 0 check (discount_percent >= 0 and discount_percent <= 95),
  lane_category text not null default '',
  negotiable boolean not null default false,
  rank text not null default 'Mythic',
  total_skins integer not null default 0 check (total_skins >= 0),
  bind_status text not null default 'All Kosong / Monsep',
  description text not null default '',
  heroes text[] not null default '{}',
  skins text[] not null default '{}',
  skin_tiers text[] not null default '{}',
  images text[] not null default '{}',
  status text not null default 'available' check (status in ('available', 'booked', 'sold')),
  featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists accounts_status_created_idx on public.accounts (status, created_at desc);
create index if not exists accounts_price_idx on public.accounts (price);
create index if not exists accounts_total_skins_idx on public.accounts (total_skins);

-- 2. Penawaran Jual Akun / Jasa Posting dari Customer (untuk preview gambar di WhatsApp)
create table if not exists public.sell_offers (
  id text primary key,
  seller_name text not null default '',
  highest_rank text not null default '',
  total_skins integer not null default 0,
  asking_price bigint not null default 0,
  bind_status text not null default '',
  platform_status text not null default '',
  notes text not null default '',
  service_type text not null default 'jual_akun' check (service_type in ('jual_akun', 'jasa_posting')),
  images text[] not null default '{}',
  created_at timestamptz not null default now()
);

-- 3. Testimoni ("APA KATA MEREKA")
create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  image_url text not null,
  caption text not null default '',
  customer_name text not null default '',
  category text not null default 'Beli Akun',
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists testimonials_active_sort_idx on public.testimonials (is_active, sort_order asc, created_at desc);

-- 4. Blog Posts
create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique not null,
  excerpt text not null default '',
  content_html text not null default '',
  thumbnail_url text not null default '',
  category text not null default 'Tips & Panduan',
  tags text[] not null default '{}',
  reading_minutes integer not null default 3,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists blog_posts_published_created_idx on public.blog_posts (published, created_at desc);

-- 5. Store Settings (optional dynamic config)
create table if not exists public.store_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- Updated_at trigger helper
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists accounts_set_updated_at on public.accounts;
create trigger accounts_set_updated_at
  before update on public.accounts
  for each row execute function public.set_updated_at();

drop trigger if exists blog_posts_set_updated_at on public.blog_posts;
create trigger blog_posts_set_updated_at
  before update on public.blog_posts
  for each row execute function public.set_updated_at();

-- Enable RLS
alter table public.accounts enable row level security;
alter table public.sell_offers enable row level security;
alter table public.testimonials enable row level security;
alter table public.blog_posts enable row level security;
alter table public.store_settings enable row level security;

-- Public Read Policies
drop policy if exists "Public read accounts" on public.accounts;
create policy "Public read accounts" on public.accounts for select using (true);

drop policy if exists "Public read sell_offers" on public.sell_offers;
create policy "Public read sell_offers" on public.sell_offers for select using (true);

drop policy if exists "Public read active testimonials" on public.testimonials;
create policy "Public read active testimonials" on public.testimonials for select using (is_active = true);

drop policy if exists "Public read published blog_posts" on public.blog_posts;
create policy "Public read published blog_posts" on public.blog_posts for select using (published = true);

drop policy if exists "Public read store_settings" on public.store_settings;
create policy "Public read store_settings" on public.store_settings for select using (true);

-- Authenticated Admin Policies
drop policy if exists "Auth manage accounts" on public.accounts;
create policy "Auth manage accounts" on public.accounts
  for all to authenticated using (true) with check (true);

drop policy if exists "Auth manage testimonials" on public.testimonials;
create policy "Auth manage testimonials" on public.testimonials
  for all to authenticated using (true) with check (true);

drop policy if exists "Auth manage blog_posts" on public.blog_posts;
create policy "Auth manage blog_posts" on public.blog_posts
  for all to authenticated using (true) with check (true);

drop policy if exists "Auth manage sell_offers" on public.sell_offers;
create policy "Auth manage sell_offers" on public.sell_offers
  for all to authenticated using (true) with check (true);

drop policy if exists "Auth manage store_settings" on public.store_settings;
create policy "Auth manage store_settings" on public.store_settings
  for all to authenticated using (true) with check (true);

-- Storage Policies (buckets created via API or dashboard)
drop policy if exists "Public read store buckets meta" on storage.buckets;
create policy "Public read store buckets meta" on storage.buckets
  for select using (id in ('catalog-images', 'testimonial-images', 'blog-images', 'sell-offers'));

drop policy if exists "Public read store buckets" on storage.objects;
create policy "Public read store buckets" on storage.objects
  for select using (bucket_id in ('catalog-images', 'testimonial-images', 'blog-images', 'sell-offers'));

drop policy if exists "Auth write store buckets" on storage.objects;
create policy "Auth write store buckets" on storage.objects
  for insert to authenticated with check (bucket_id in ('catalog-images', 'testimonial-images', 'blog-images', 'sell-offers'));

drop policy if exists "Auth update store buckets" on storage.objects;
create policy "Auth update store buckets" on storage.objects
  for update to authenticated using (bucket_id in ('catalog-images', 'testimonial-images', 'blog-images', 'sell-offers'));

drop policy if exists "Auth delete store buckets" on storage.objects;
create policy "Auth delete store buckets" on storage.objects
  for delete to authenticated using (bucket_id in ('catalog-images', 'testimonial-images', 'blog-images', 'sell-offers'));

-- Grant schema and table privileges to Supabase API roles
grant usage on schema public to postgres, anon, authenticated, service_role;
grant all privileges on all tables in schema public to postgres, anon, authenticated, service_role;
grant all privileges on all sequences in schema public to postgres, anon, authenticated, service_role;
grant all privileges on all functions in schema public to postgres, anon, authenticated, service_role;
alter default privileges in schema public grant all on tables to postgres, anon, authenticated, service_role;
alter default privileges in schema public grant all on sequences to postgres, anon, authenticated, service_role;
alter default privileges in schema public grant all on functions to postgres, anon, authenticated, service_role;

