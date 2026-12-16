-- Free error monitoring: the server writes every unexpected error here (no personal data, secret links masked)
-- and emails an alert at most once per hour. Only the service role can read or write it.
create table public.error_log (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  message text not null check (char_length(message) <= 1000),
  digest text,
  path text,
  route_path text,
  route_type text,
  emailed boolean not null default false
);
create index if not exists error_log_created_idx on public.error_log (created_at desc);
alter table public.error_log enable row level security;
-- (No policies on purpose: server only.)
