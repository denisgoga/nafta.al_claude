-- Drivers can report that a station no longer exists. A station is hidden
-- once two different people report it within 90 days.
create table station_flags (
  id bigint generated always as identity primary key,
  station_id text not null references stations (id) on delete cascade,
  reason text not null default 'closed' check (reason in ('closed')),
  ip_hash text not null,
  created_at timestamptz not null default now(),
  unique (station_id, ip_hash)
);
create index station_flags_recent_idx on station_flags (created_at desc);
alter table station_flags enable row level security;
