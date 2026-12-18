-- Hard Disk Clone Manager — database tables.
-- Run this once in Supabase: Dashboard → SQL Editor → New query → paste → Run.

-- HDD/SSD drives
create table if not exists public.drives (
  id         bigint generated always as identity primary key,
  name       text not null check (char_length(name) between 1 and 60),
  storage    text not null check (char_length(storage) between 1 and 20),
  created_at timestamptz not null default now()
);

-- Two drives can't have the same name (HDD 1 and hdd 1 count as the same).
create unique index if not exists drives_name_unique on public.drives (lower(name));

-- Clone records. Deleting a drive also deletes its clones.
create table if not exists public.clones (
  id         bigint generated always as identity primary key,
  drive_id   bigint not null references public.drives (id) on delete cascade,
  name       text not null check (char_length(name) between 1 and 120),
  clone_date date not null,
  created_at timestamptz not null default now()
);

create index if not exists clones_drive_id_idx on public.clones (drive_id);

-- Row Level Security is on with no policies, so the public (anon/publishable)
-- key cannot read or change anything. Only the app's server, using the secret
-- key from .env.local, can access these tables.
alter table public.drives enable row level security;
alter table public.clones enable row level security;

-- Let the app's server (secret key = service_role) use these tables.
-- Needed on projects where new tables are not exposed to the Data API automatically.
grant usage on schema public to service_role;
grant select, insert, update, delete on table public.drives, public.clones to service_role;
grant usage, select on all sequences in schema public to service_role;
