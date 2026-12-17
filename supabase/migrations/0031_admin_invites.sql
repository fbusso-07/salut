-- Salut team (admin) + venue invites: the two ways a venue joins.
--  1) The venue applies (/venues/apply) and an admin approves it.
--  2) An admin invites a venue with a personal link (/venues/join/<code>); the owner signs in with Google and claims it.

create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;
create policy "admins see themselves" on public.admins for select to authenticated using (user_id = auth.uid());

-- The project owner (the account that owns the sample venues) is the first admin
insert into public.admins (user_id)
select distinct owner_id from public.venues where owner_id is not null
on conflict do nothing;

create table if not exists public.venue_invites (
  code text primary key check (code ~ '^[a-z0-9]{10,32}$'),
  created_at timestamptz not null default now(),
  created_by uuid references auth.users(id) on delete set null,
  venue_name text not null check (char_length(venue_name) between 2 and 120),
  city text not null check (char_length(city) between 2 and 80),
  country text not null check (country in ('US', 'AR')),
  application_id uuid references public.venue_applications(id) on delete set null,
  used_by uuid references auth.users(id) on delete set null,
  used_at timestamptz,
  venue_id uuid references public.venues(id) on delete set null,
  expires_at timestamptz not null default now() + interval '30 days'
);
alter table public.venue_invites enable row level security;
-- No policies: read and written only by the server after checking the code or the admin.
revoke all on public.venue_invites from anon, authenticated;

alter table public.venue_applications add column if not exists reviewed_at timestamptz;
alter table public.venue_applications add column if not exists venue_id uuid references public.venues(id) on delete set null;
