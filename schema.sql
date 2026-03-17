-- CommunityBridge (prototype) Supabase schema
-- Run this in Supabase SQL editor.

create extension if not exists "uuid-ossp";

-- RESOURCES
create table if not exists public.resources (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  category text not null,
  provider_name text not null,
  verified boolean not null default false,
  summary text,
  description text,
  location_area text,
  city text not null,
  state text,
  pincode text,
  address text,
  timings text,
  eligibility text,
  documents text,
  phone text,
  whatsapp text,
  email text,
  website text,
  status text not null default 'Published',
  updated_at timestamptz not null default now()
);

create index if not exists resources_city_idx on public.resources (city);
create index if not exists resources_pincode_idx on public.resources (pincode);
create index if not exists resources_category_idx on public.resources (category);
create index if not exists resources_status_idx on public.resources (status);

-- RATINGS (1 per fingerprint per resource)
create table if not exists public.ratings (
  id uuid primary key default uuid_generate_v4(),
  resource_id uuid not null references public.resources(id) on delete cascade,
  fingerprint_id text not null,
  rating int not null check (rating between 1 and 5),
  created_at timestamptz not null default now(),
  unique(resource_id, fingerprint_id)
);

create index if not exists ratings_resource_id_idx on public.ratings (resource_id);

-- FEEDBACK
create table if not exists public.feedback (
  id uuid primary key default uuid_generate_v4(),
  fingerprint_id text not null,
  message text not null,
  contact_optional text,
  created_at timestamptz not null default now()
);

-- CONTRIBUTORS
create table if not exists public.contributors (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  city text not null,
  skills text,
  availability text,
  contact_optional text,
  approved boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists contributors_city_idx on public.contributors (city);
create index if not exists contributors_approved_idx on public.contributors (approved);

-- Ratings summary view
create or replace view public.resource_rating_summary as
select
  resource_id,
  round(avg(rating)::numeric, 2) as avg_rating,
  count(*)::int as rating_count
from public.ratings
group by resource_id;

-- Convenience view for resources + rating summary
create or replace view public.resources_with_ratings as
select
  r.*,
  coalesce(s.avg_rating, 0)::numeric as avg_rating,
  coalesce(s.rating_count, 0)::int as rating_count
from public.resources r
left join public.resource_rating_summary s
  on s.resource_id = r.id;

-- RLS (prototype-friendly)
alter table public.resources enable row level security;
alter table public.ratings enable row level security;
alter table public.feedback enable row level security;
alter table public.contributors enable row level security;

-- NOTE: The following policies are intentionally permissive for a prototype/demo.
-- Tighten these before any real deployment.

drop policy if exists "resources_read_all" on public.resources;
create policy "resources_read_all" on public.resources for select using (true);
drop policy if exists "resources_write_all" on public.resources;
create policy "resources_write_all" on public.resources for insert with check (true);
drop policy if exists "resources_update_all" on public.resources;
create policy "resources_update_all" on public.resources for update using (true) with check (true);
drop policy if exists "resources_delete_all" on public.resources;
create policy "resources_delete_all" on public.resources for delete using (true);

drop policy if exists "ratings_read_all" on public.ratings;
create policy "ratings_read_all" on public.ratings for select using (true);
drop policy if exists "ratings_write_all" on public.ratings;
create policy "ratings_write_all" on public.ratings for insert with check (true);
drop policy if exists "ratings_update_all" on public.ratings;
create policy "ratings_update_all" on public.ratings for update using (true) with check (true);

drop policy if exists "feedback_write_all" on public.feedback;
create policy "feedback_write_all" on public.feedback for insert with check (true);
drop policy if exists "feedback_read_all" on public.feedback;
create policy "feedback_read_all" on public.feedback for select using (true);

drop policy if exists "contributors_read_approved" on public.contributors;
create policy "contributors_read_approved" on public.contributors for select using (approved = true);
drop policy if exists "contributors_write_all" on public.contributors;
create policy "contributors_write_all" on public.contributors for insert with check (true);

