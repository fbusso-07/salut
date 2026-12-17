-- "Apply to list your venue": businesses apply from /venues/apply instead of writing an email.
-- Rows are written only by the server (admin client) after validation; nobody can read or write them from the browser.
create table if not exists public.venue_applications (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  user_id uuid references auth.users(id) on delete set null, -- the applicant's Salut account, if signed in (makes approval one step)
  venue_name text not null check (char_length(venue_name) between 2 and 120),
  city text not null check (char_length(city) between 2 and 80),
  kind text not null check (kind in ('experience', 'product', 'both')),
  offer text not null check (char_length(offer) between 10 and 1500),
  contact_name text not null check (char_length(contact_name) between 2 and 120),
  email text not null check (char_length(email) between 5 and 200),
  phone text check (char_length(phone) <= 40),
  website text check (char_length(website) <= 300),
  status text not null default 'new' check (status in ('new', 'approved', 'declined'))
);
alter table public.venue_applications enable row level security;
-- No policies on purpose: only the service role (server) can touch this table.
revoke all on public.venue_applications from anon, authenticated;
create index if not exists venue_applications_email_idx on public.venue_applications (lower(email), created_at desc);
