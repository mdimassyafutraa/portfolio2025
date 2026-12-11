-- Portfolio CMS schema. Run once in the Supabase SQL editor, then seed.sql.
-- Translatable text is jsonb {"id": "...", "en": "..."}; translatable lists are {"id": [...], "en": [...]}.
-- EN may be empty: the site falls back to ID.

-- 1. Login accounts: only auth users listed here may edit content.
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- 2/3/7. Single-record sections: 'hero', 'about', 'contact'.
create table if not exists public.sections (
  key text primary key check (key in ('hero', 'about', 'contact')),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 4. Experience, its career stages and photo gallery.
create table if not exists public.experiences (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  company text not null,
  role jsonb not null default '{}'::jsonb,
  display_role jsonb not null default '{}'::jsonb,
  period jsonb not null default '{}'::jsonb,
  location jsonb not null default '{}'::jsonb,
  type jsonb not null default '{}'::jsonb,
  summary jsonb not null default '{}'::jsonb,
  skills jsonb not null default '{"id": [], "en": []}'::jsonb,
  cover_url text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.experience_stages (
  id uuid primary key default gen_random_uuid(),
  experience_id uuid not null references public.experiences (id) on delete cascade,
  title jsonb not null default '{}'::jsonb,
  period jsonb not null default '{}'::jsonb,
  badge jsonb not null default '{}'::jsonb,
  description jsonb not null default '{}'::jsonb,
  responsibilities jsonb not null default '{"id": [], "en": []}'::jsonb,
  sort_order int not null default 0
);

create table if not exists public.experience_photos (
  id uuid primary key default gen_random_uuid(),
  experience_id uuid not null references public.experiences (id) on delete cascade,
  image_url text not null,
  title jsonb not null default '{}'::jsonb,
  tag text,
  sort_order int not null default 0
);

-- 5. Projects.
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title jsonb not null default '{}'::jsonb,
  category text not null default '',
  tags text[] not null default '{}',
  link text,
  image_url text,
  description jsonb not null default '{}'::jsonb,
  highlights jsonb not null default '{"id": [], "en": []}'::jsonb,
  sort_order int not null default 0
);

-- 6. Tools & skills. icon_url empty = automatic default icon.
create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('tech', 'admin', 'business')),
  label jsonb not null default '{}'::jsonb,
  description jsonb not null default '{}'::jsonb,
  icon_url text,
  sort_order int not null default 0
);

-- 7. Social links. icon_url empty = icon picked from the URL (instagram.com -> Instagram).
create table if not exists public.socials (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  url text not null,
  icon_url text,
  sort_order int not null default 0
);

-- Visitor counter. Anyone may insert one row per visit; only admins may read.
create table if not exists public.visits (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  visitor_id text not null check (length(visitor_id) between 8 and 64),
  path text check (length(path) <= 200),
  referrer text check (length(referrer) <= 300),
  country text check (length(country) <= 8),
  device text check (device in ('mobile', 'desktop'))
);
create index if not exists visits_created_at_idx on public.visits (created_at);

-- Row level security: public read for content, admin-only writes.
do $$
declare t text;
begin
  foreach t in array array['sections','experiences','experience_stages','experience_photos','projects','skills','socials'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "public read" on public.%I', t);
    execute format('create policy "public read" on public.%I for select using (true)', t);
    execute format('drop policy if exists "admin write" on public.%I', t);
    execute format('create policy "admin write" on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;

alter table public.admins enable row level security;
drop policy if exists "admin read" on public.admins;
create policy "admin read" on public.admins for select to authenticated using (public.is_admin());

alter table public.visits enable row level security;
drop policy if exists "anyone insert" on public.visits;
create policy "anyone insert" on public.visits for insert to anon, authenticated with check (true);
drop policy if exists "admin read" on public.visits;
create policy "admin read" on public.visits for select to authenticated using (public.is_admin());

-- Dashboard numbers in one call (admins only).
create or replace function public.visit_stats(days int default 30) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare result jsonb;
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  select jsonb_build_object(
    'total', (select count(*) from visits),
    'unique', (select count(distinct visitor_id) from visits),
    'today', (select count(*) from visits where created_at >= date_trunc('day', now() at time zone 'Asia/Jakarta') at time zone 'Asia/Jakarta'),
    'last7', (select count(*) from visits where created_at >= now() - interval '7 days'),
    'daily', (select coalesce(jsonb_agg(jsonb_build_object('day', d, 'views', v, 'visitors', u) order by d), '[]'::jsonb) from (
        select (created_at at time zone 'Asia/Jakarta')::date d, count(*) v, count(distinct visitor_id) u
        from visits where created_at >= now() - make_interval(days => days) group by 1) x),
    'referrers', (select coalesce(jsonb_agg(jsonb_build_object('name', r, 'count', c) order by c desc), '[]'::jsonb) from (
        select coalesce(nullif(referrer, ''), 'Langsung') r, count(*) c from visits
        where created_at >= now() - make_interval(days => days) group by 1 order by 2 desc limit 8) x),
    'countries', (select coalesce(jsonb_agg(jsonb_build_object('name', r, 'count', c) order by c desc), '[]'::jsonb) from (
        select coalesce(country, '?') r, count(*) c from visits
        where created_at >= now() - make_interval(days => days) group by 1 order by 2 desc limit 8) x),
    'devices', (select coalesce(jsonb_object_agg(coalesce(device, '?'), c), '{}'::jsonb) from (
        select device, count(*) c from visits where created_at >= now() - make_interval(days => days) group by 1) x)
  ) into result;
  return result;
end $$;
revoke execute on function public.visit_stats(int) from anon;

-- Storage for uploaded (already compressed) images.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 2097152, array['image/webp', 'image/jpeg', 'image/png', 'image/svg+xml'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "media admin insert" on storage.objects;
create policy "media admin insert" on storage.objects for insert to authenticated with check (bucket_id = 'media' and public.is_admin());
drop policy if exists "media admin update" on storage.objects;
create policy "media admin update" on storage.objects for update to authenticated using (bucket_id = 'media' and public.is_admin());
drop policy if exists "media admin delete" on storage.objects;
create policy "media admin delete" on storage.objects for delete to authenticated using (bucket_id = 'media' and public.is_admin());
