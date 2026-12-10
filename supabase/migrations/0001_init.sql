-- nafta.al schema. All reads and writes go through the Next.js server with the
-- service role key, so RLS is enabled with no public policies: the anon key
-- can only be used for login.

create table companies (
  slug text primary key,
  name text not null,
  color text not null default '#475569'
);

create table stations (
  id text primary key,                -- e.g. "osm-node-123456"
  name text not null,
  company_slug text not null references companies (slug),
  city_slug text not null,
  address text,
  lat double precision not null,
  lon double precision not null,
  has_lpg boolean not null default false,
  open_24h boolean not null default false,
  osm_id text unique,
  active boolean not null default true,
  updated_at timestamptz not null default now()
);
create index stations_city_idx on stations (city_slug);
create index stations_company_idx on stations (company_slug);

-- Maximum prices set by the Transparency Board (Bordi i Transparencës), lekë per liter.
create table caps (
  id bigint generated always as identity primary key,
  effective_at timestamptz not null unique,
  diesel numeric(6, 2),
  petrol numeric(6, 2),
  lpg numeric(6, 2),
  source_url text,
  created_at timestamptz not null default now()
);

create table price_reports (
  id bigint generated always as identity primary key,
  station_id text not null references stations (id) on delete cascade,
  fuel text not null check (fuel in ('diesel', 'petrol', 'lpg')),
  price numeric(6, 2) not null check (price > 0 and price < 500),
  source text not null check (source in ('company', 'driver')),
  reported_at timestamptz not null default now(),
  ip_hash text,                        -- salted hash, only for rate limiting
  user_id uuid references auth.users (id) on delete set null
);
create index price_reports_station_idx on price_reports (station_id, fuel, reported_at desc);
create index price_reports_recent_idx on price_reports (reported_at desc);
create index price_reports_ip_idx on price_reports (ip_hash, reported_at desc);

-- Which logged-in users may set prices for which company.
create table company_members (
  user_id uuid not null references auth.users (id) on delete cascade,
  company_slug text not null references companies (slug) on delete cascade,
  primary key (user_id, company_slug)
);

alter table companies enable row level security;
alter table stations enable row level security;
alter table caps enable row level security;
alter table price_reports enable row level security;
alter table company_members enable row level security;
