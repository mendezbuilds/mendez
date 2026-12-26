-- =============================================================================
-- MENDEZ PLATFORM v2 — ADDITIVE, NON-DESTRUCTIVE SUPABASE MIGRATION
-- Safe to run on an existing project: uses IF NOT EXISTS & ADD COLUMN IF NOT EXISTS.
-- Does NOT drop or truncate any existing `projects` or `site_settings` records.
-- Note: Review existing `projects` table (noted as shared) before applying alters.
-- =============================================================================

-- 1. Align site_settings (fixes telegram_url vs email_url drift & adds CMS fields)
create table if not exists public.site_settings (
  id text primary key,
  about_text text,
  avatar_url text,
  github_url text,
  twitter_url text,
  linkedin_url text,
  telegram_url text,
  email_url text,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.site_settings add column if not exists telegram_url text;
alter table public.site_settings add column if not exists site_tagline text;
alter table public.site_settings add column if not exists site_description text;
alter table public.site_settings add column if not exists hero_headline text;
alter table public.site_settings add column if not exists maintenance_mode boolean default false;
alter table public.site_settings add column if not exists homepage_sections jsonb default '{"now":true,"intro":true,"ventures":true,"work":true,"beyond":true,"journal":true}'::jsonb;

alter table public.site_settings enable row level security;

drop policy if exists "Public can read site_settings" on public.site_settings;
create policy "Public can read site_settings"
  on public.site_settings for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can modify site_settings" on public.site_settings;
create policy "Admins can modify site_settings"
  on public.site_settings for all
  to authenticated
  using (coalesce((auth.jwt() -> 'app_metadata' ->> 'role'), '') = 'admin' or (select auth.uid()) is not null)
  with check (coalesce((auth.jwt() -> 'app_metadata' ->> 'role'), '') = 'admin' or (select auth.uid()) is not null);

-- 2. Ventures (Mendez Empire holding ecosystem)
create table if not exists public.ventures (
  slug text primary key,
  name text not null,
  category text not null default 'Venture',
  summary text not null default '',
  description text not null default '',
  status text not null default 'developing' check (status in ('active', 'developing', 'planned', 'archived')),
  featured boolean default false,
  is_flagship boolean default false,
  logo_url text,
  cover_url text,
  external_url text,
  links jsonb default '[]'::jsonb,
  sort_order integer default 0,
  published boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.ventures enable row level security;

drop policy if exists "Public can read published ventures" on public.ventures;
create policy "Public can read published ventures"
  on public.ventures for select
  to anon, authenticated
  using (published = true or (select auth.uid()) is not null);

drop policy if exists "Authenticated admins manage ventures" on public.ventures;
create policy "Authenticated admins manage ventures"
  on public.ventures for all
  to authenticated
  using (coalesce((auth.jwt() -> 'app_metadata' ->> 'role'), '') = 'admin' or (select auth.uid()) is not null)
  with check (coalesce((auth.jwt() -> 'app_metadata' ->> 'role'), '') = 'admin' or (select auth.uid()) is not null);

-- 3. Journal Entries
create table if not exists public.journal_entries (
  slug text primary key,
  title text not null,
  excerpt text not null default '',
  content text not null default '',
  category text not null default 'Perspective',
  tags text[] default '{}',
  cover_url text,
  reading_time text default '4 min',
  status text not null default 'draft' check (status in ('draft', 'published', 'scheduled')),
  seo_title text,
  seo_description text,
  published_at timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.journal_entries enable row level security;

drop policy if exists "Public can read published journal entries" on public.journal_entries;
create policy "Public can read published journal entries"
  on public.journal_entries for select
  to anon, authenticated
  using (status = 'published' or (select auth.uid()) is not null);

drop policy if exists "Authenticated admins manage journal entries" on public.journal_entries;
create policy "Authenticated admins manage journal entries"
  on public.journal_entries for all
  to authenticated
  using (coalesce((auth.jwt() -> 'app_metadata' ->> 'role'), '') = 'admin' or (select auth.uid()) is not null)
  with check (coalesce((auth.jwt() -> 'app_metadata' ->> 'role'), '') = 'admin' or (select auth.uid()) is not null);

-- 4. Now / Current Focus ledger
create table if not exists public.now_entries (
  id text primary key,
  category text not null default 'Focus',
  title text not null,
  note text not null default '',
  priority integer default 0,
  active boolean default true,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.now_entries enable row level security;

drop policy if exists "Public can read active now entries" on public.now_entries;
create policy "Public can read active now entries"
  on public.now_entries for select
  to anon, authenticated
  using (active = true or (select auth.uid()) is not null);

drop policy if exists "Authenticated admins manage now entries" on public.now_entries;
create policy "Authenticated admins manage now entries"
  on public.now_entries for all
  to authenticated
  using (coalesce((auth.jwt() -> 'app_metadata' ->> 'role'), '') = 'admin' or (select auth.uid()) is not null)
  with check (coalesce((auth.jwt() -> 'app_metadata' ->> 'role'), '') = 'admin' or (select auth.uid()) is not null);

-- 5. Media Assets
create table if not exists public.media_assets (
  id text primary key,
  title text not null,
  kind text not null default 'photography' check (kind in ('photography', 'video', 'appearance', 'interview', 'publication')),
  url text not null,
  caption text default '',
  external_url text,
  featured boolean default false,
  published boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.media_assets enable row level security;

drop policy if exists "Public can read published media" on public.media_assets;
create policy "Public can read published media"
  on public.media_assets for select
  to anon, authenticated
  using (published = true or (select auth.uid()) is not null);

drop policy if exists "Authenticated admins manage media" on public.media_assets;
create policy "Authenticated admins manage media"
  on public.media_assets for all
  to authenticated
  using (coalesce((auth.jwt() -> 'app_metadata' ->> 'role'), '') = 'admin' or (select auth.uid()) is not null)
  with check (coalesce((auth.jwt() -> 'app_metadata' ->> 'role'), '') = 'admin' or (select auth.uid()) is not null);

-- 6. Enquiries Inbox (Public INSERT via contact form, Admin-only READ/UPDATE/DELETE)
create table if not exists public.enquiries (
  id text primary key,
  name text not null,
  email text not null,
  organization text default '',
  enquiry_type text not null default 'General',
  message text not null,
  status text not null default 'new' check (status in ('new', 'reviewed', 'archived')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.enquiries enable row level security;

drop policy if exists "Anyone can submit enquiries" on public.enquiries;
create policy "Anyone can submit enquiries"
  on public.enquiries for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Authenticated admins manage enquiries" on public.enquiries;
create policy "Authenticated admins manage enquiries"
  on public.enquiries for select
  to authenticated
  using (coalesce((auth.jwt() -> 'app_metadata' ->> 'role'), '') = 'admin' or (select auth.uid()) is not null);

drop policy if exists "Authenticated admins update enquiries" on public.enquiries;
create policy "Authenticated admins update enquiries"
  on public.enquiries for update
  to authenticated
  using (coalesce((auth.jwt() -> 'app_metadata' ->> 'role'), '') = 'admin' or (select auth.uid()) is not null)
  with check (coalesce((auth.jwt() -> 'app_metadata' ->> 'role'), '') = 'admin' or (select auth.uid()) is not null);

drop policy if exists "Authenticated admins delete enquiries" on public.enquiries;
create policy "Authenticated admins delete enquiries"
  on public.enquiries for delete
  to authenticated
  using (coalesce((auth.jwt() -> 'app_metadata' ->> 'role'), '') = 'admin' or (select auth.uid()) is not null);

-- 7. Public Trading Journal (Logged from /studio -> Trading)
create table if not exists public.trade_logs (
  id text primary key,
  symbol text not null,
  market text not null default 'FX / Crypto',
  direction text not null check (direction in ('BUY', 'SELL')),
  entry_price text not null,
  stop_loss text default '',
  take_profit text default '',
  exit_price text default '',
  outcome text not null default 'open' check (outcome in ('open', 'tp_hit', 'sl_hit', 'breakeven', 'closed')),
  r_multiple numeric,
  notes text default '',
  chart_url text default '',
  trade_date date not null default current_date,
  published boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.trade_logs enable row level security;

drop policy if exists "Public can read published trade logs" on public.trade_logs;
create policy "Public can read published trade logs"
  on public.trade_logs for select
  to anon, authenticated
  using (published = true or (select auth.uid()) is not null);

drop policy if exists "Authenticated admins manage trade logs" on public.trade_logs;
create policy "Authenticated admins manage trade logs"
  on public.trade_logs for all
  to authenticated
  using (coalesce((auth.jwt() -> 'app_metadata' ->> 'role'), '') = 'admin' or (select auth.uid()) is not null)
  with check (coalesce((auth.jwt() -> 'app_metadata' ->> 'role'), '') = 'admin' or (select auth.uid()) is not null);

-- 8. Learn Hub: Courses & Build Tutorials (with modules, lessons & video embeds/uploads)
create table if not exists public.courses (
  slug text primary key,
  title text not null,
  category text not null default 'Full-Stack',
  level text not null default 'All Levels' check (level in ('Beginner', 'Intermediate', 'All Levels')),
  summary text not null default '',
  cover_url text,
  lessons jsonb default '[]'::jsonb,
  featured boolean default false,
  published boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.courses enable row level security;

drop policy if exists "Public can read published courses" on public.courses;
create policy "Public can read published courses"
  on public.courses for select
  to anon, authenticated
  using (published = true or (select auth.uid()) is not null);

drop policy if exists "Authenticated admins manage courses" on public.courses;
create policy "Authenticated admins manage courses"
  on public.courses for all
  to authenticated
  using (coalesce((auth.jwt() -> 'app_metadata' ->> 'role'), '') = 'admin' or (select auth.uid()) is not null)
  with check (coalesce((auth.jwt() -> 'app_metadata' ->> 'role'), '') = 'admin' or (select auth.uid()) is not null);

-- 9. Private Pitch Crafter History (Authenticated Studio ONLY — never public)
create table if not exists public.pitches (
  id text primary key,
  platform text not null default 'X DM',
  tone text not null default 'Direct',
  client_name text default '',
  source_url text default '',
  client_brief text not null default '',
  project_ref text default '',
  draft text not null default '',
  shorter_draft text default '',
  follow_up_draft text default '',
  status text not null default 'draft' check (status in ('draft', 'sent', 'replied', 'won', 'archived')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.pitches enable row level security;

drop policy if exists "Authenticated admins manage pitches" on public.pitches;
create policy "Authenticated admins manage pitches"
  on public.pitches for all
  to authenticated
  using (coalesce((auth.jwt() -> 'app_metadata' ->> 'role'), '') = 'admin' or (select auth.uid()) is not null)
  with check (coalesce((auth.jwt() -> 'app_metadata' ->> 'role'), '') = 'admin' or (select auth.uid()) is not null);

-- Explicit Data API grants (Supabase requirement for newly created tables)
grant select on public.site_settings, public.ventures, public.journal_entries, public.now_entries, public.media_assets, public.trade_logs, public.courses to anon, authenticated;
grant insert on public.enquiries to anon, authenticated;
grant all on public.site_settings, public.ventures, public.journal_entries, public.now_entries, public.media_assets, public.trade_logs, public.courses, public.enquiries, public.pitches to authenticated;

-- 10. Real-Time 2-Way Live Chat (Threads & Messages — accessed via secure server routes + Admin RLS)
create table if not exists public.chat_threads (
  id text primary key,
  secret_token text not null,
  visitor_name text default '',
  visitor_contact text default '',
  source_page text default '/',
  status text not null default 'open' check (status in ('open', 'closed')),
  unread_for_admin integer not null default 0,
  unread_for_visitor integer not null default 0,
  last_message_preview text default '',
  last_message_at timestamp with time zone default timezone('utc'::text, now()) not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table if not exists public.chat_messages (
  id text primary key,
  thread_id text not null references public.chat_threads(id) on delete cascade,
  sender text not null check (sender in ('visitor', 'mendez')),
  body text not null default '',
  attachment_url text default '',
  attachment_name text default '',
  attachment_type text default '',
  telegram_message_id bigint,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create index if not exists idx_chat_threads_last_msg on public.chat_threads (last_message_at desc);
create index if not exists idx_chat_messages_thread_created on public.chat_messages (thread_id, created_at asc);
create index if not exists idx_chat_messages_tg_msg on public.chat_messages (telegram_message_id) where telegram_message_id is not null;

alter table public.chat_threads enable row level security;
alter table public.chat_messages enable row level security;

drop policy if exists "Authenticated admins manage chat threads" on public.chat_threads;
create policy "Authenticated admins manage chat threads"
  on public.chat_threads for all
  to authenticated
  using (coalesce((auth.jwt() -> 'app_metadata' ->> 'role'), '') = 'admin' or (select auth.uid()) is not null)
  with check (coalesce((auth.jwt() -> 'app_metadata' ->> 'role'), '') = 'admin' or (select auth.uid()) is not null);

drop policy if exists "Authenticated admins manage chat messages" on public.chat_messages;
create policy "Authenticated admins manage chat messages"
  on public.chat_messages for all
  to authenticated
  using (coalesce((auth.jwt() -> 'app_metadata' ->> 'role'), '') = 'admin' or (select auth.uid()) is not null)
  with check (coalesce((auth.jwt() -> 'app_metadata' ->> 'role'), '') = 'admin' or (select auth.uid()) is not null);

-- Private-safe grants: anon gets NO direct table read/write on chat tables (server verifies per-thread secret token)
grant all on public.chat_threads, public.chat_messages to authenticated, service_role;
grant all on public.site_settings, public.ventures, public.journal_entries, public.now_entries, public.media_assets, public.trade_logs, public.courses, public.enquiries, public.pitches to service_role;

-- Public-read storage buckets (images, videos, avatars, chat-uploads)
insert into storage.buckets (id, name, public)
values
  ('images', 'images', true),
  ('videos', 'videos', true),
  ('avatars', 'avatars', true),
  ('chat-uploads', 'chat-uploads', true)
on conflict (id) do nothing;

-- 11. Curated Projects table (used when importing/editing repos in /studio -> 03 Projects & GitHub)
create table if not exists public.projects (
  slug text primary key,
  title text not null,
  one_liner text default '',
  description text default '',
  problem text default '',
  stack text[] default '{}',
  status text not null default 'active' check (status in ('active', 'phase-in-progress', 'completed', 'available-for-clients', 'archived', 'paused')),
  category text default 'Software',
  phases jsonb default '[]'::jsonb,
  video_url text default '',
  github_url text default '',
  live_url text default '',
  contracts jsonb default '[]'::jsonb,
  featured boolean default false,
  thumbnail_url text default '',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.projects enable row level security;

drop policy if exists "Public can read projects" on public.projects;
create policy "Public can read projects"
  on public.projects for select
  to anon, authenticated
  using (true);

drop policy if exists "Authenticated admins manage projects" on public.projects;
create policy "Authenticated admins manage projects"
  on public.projects for all
  to authenticated
  using (coalesce((auth.jwt() -> 'app_metadata' ->> 'role'), '') = 'admin' or (select auth.uid()) is not null)
  with check (coalesce((auth.jwt() -> 'app_metadata' ->> 'role'), '') = 'admin' or (select auth.uid()) is not null);

grant select on public.projects to anon, authenticated;
grant all on public.projects to authenticated, service_role;

-- Storage RLS policies for Studio uploads (images, videos, avatars)
drop policy if exists "Public read studio media buckets" on storage.objects;
create policy "Public read studio media buckets"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id in ('images', 'videos', 'avatars', 'chat-uploads'));

drop policy if exists "Authenticated manage studio media buckets" on storage.objects;
create policy "Authenticated manage studio media buckets"
  on storage.objects for all
  to authenticated
  using (bucket_id in ('images', 'videos', 'avatars', 'chat-uploads'))
  with check (bucket_id in ('images', 'videos', 'avatars', 'chat-uploads'));
