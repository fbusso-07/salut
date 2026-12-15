-- Salut database: 7 tables ("planillas")
-- profiles, venues, catalog_items, group_gifts, gift_options, contributions, vouchers

-- 1. Users who sign in with Google (organizers and venue owners)
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  avatar_url text,
  role text not null default 'organizer' check (role in ('organizer', 'venue')),
  created_at timestamptz not null default now()
);

-- 2. Venues: spas, restaurants, wineries, shops
create table public.venues (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references public.profiles (id) on delete set null,
  name text not null,
  city text not null,
  country text not null check (country in ('US', 'AR')),
  description text,
  verified boolean not null default false,
  created_at timestamptz not null default now()
);

-- 3. Catalog: experiences and premium products, each in one of 4 tiers
create table public.catalog_items (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  venue_id uuid references public.venues (id) on delete cascade,
  kind text not null check (kind in ('experience', 'product')),
  tier text not null check (tier in ('brut', 'reserve', 'grand_cru', 'prestige')),
  title text not null,
  description text not null,
  includes text[] not null default '{}',
  city text not null,
  country text not null check (country in ('US', 'AR')),
  price_cents integer not null check (price_cents > 0), -- all-inclusive price in US$ cents
  guests integer not null default 2,                     -- how many people it is for
  photo_url text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 4. Group gifts created by an organizer
create table public.group_gifts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,                     -- the shareable link: /g/<slug>
  organizer_id uuid not null references public.profiles (id) on delete cascade,
  recipient_name text not null,
  occasion text,
  mode text not null default 'for_recipient' check (mode in ('for_recipient', 'all_together')),
  deadline date not null,
  goal_cents integer not null check (goal_cents > 0),
  status text not null default 'collecting' check (status in ('collecting', 'funded', 'redeemed', 'cancelled')),
  recipient_photo_url text,
  winning_item_id uuid references public.catalog_items (id),
  created_at timestamptz not null default now()
);

-- 5. Options to vote on (1 = no vote, 2-3 = friends vote when they pay)
create table public.gift_options (
  id uuid primary key default gen_random_uuid(),
  gift_id uuid not null references public.group_gifts (id) on delete cascade,
  item_id uuid not null references public.catalog_items (id),
  position integer not null default 1,
  unique (gift_id, item_id)
);

-- 6. Each friend's payment, vote and message
create table public.contributions (
  id uuid primary key default gen_random_uuid(),
  gift_id uuid not null references public.group_gifts (id) on delete cascade,
  contributor_name text not null,
  contributor_email text,
  amount_cents integer not null check (amount_cents > 0),
  tip_cents integer not null default 0 check (tip_cents >= 0),
  voted_option_id uuid references public.gift_options (id),
  note text,
  stripe_session_id text unique,
  status text not null default 'pending' check (status in ('pending', 'paid', 'refunded')),
  created_at timestamptz not null default now()
);

-- 7. The voucher issued when the gift is fully funded
create table public.vouchers (
  id uuid primary key default gen_random_uuid(),
  gift_id uuid not null unique references public.group_gifts (id) on delete cascade,
  item_id uuid not null references public.catalog_items (id),
  code text not null unique,
  booking_at timestamptz,
  status text not null default 'issued' check (status in ('issued', 'booked', 'redeemed', 'changed')),
  created_at timestamptz not null default now()
);

create index on public.catalog_items (country, tier) where active;
create index on public.contributions (gift_id) where status = 'paid';

-- ---------- Security rules (Row Level Security) ----------
alter table public.profiles enable row level security;
alter table public.venues enable row level security;
alter table public.catalog_items enable row level security;
alter table public.group_gifts enable row level security;
alter table public.gift_options enable row level security;
alter table public.contributions enable row level security;
alter table public.vouchers enable row level security;

-- Profiles: each person sees and edits only their own
create policy "own profile read" on public.profiles for select using (auth.uid() = id);
create policy "own profile update" on public.profiles for update using (auth.uid() = id);

-- Venues and catalog: anyone can browse; venue owners edit their own
create policy "venues are public" on public.venues for select using (true);
create policy "owner edits venue" on public.venues for update using (auth.uid() = owner_id);
create policy "active catalog is public" on public.catalog_items for select
  using (active or exists (select 1 from public.venues v where v.id = venue_id and v.owner_id = auth.uid()));
create policy "owner edits items" on public.catalog_items for update
  using (exists (select 1 from public.venues v where v.id = venue_id and v.owner_id = auth.uid()));

-- Group gifts: anyone with the link can see the gift; only the organizer creates/edits it
create policy "gift visible by link" on public.group_gifts for select using (true);
create policy "organizer creates gift" on public.group_gifts for insert with check (auth.uid() = organizer_id);
create policy "organizer edits gift" on public.group_gifts for update using (auth.uid() = organizer_id);

create policy "options visible by link" on public.gift_options for select using (true);
create policy "organizer adds options" on public.gift_options for insert
  with check (exists (select 1 from public.group_gifts g where g.id = gift_id and g.organizer_id = auth.uid()));

-- Contributions: amounts are private. Only the organizer sees them.
-- Payments are written by the server (Stripe webhook), never directly by the browser.
create policy "organizer sees contributions" on public.contributions for select
  using (exists (select 1 from public.group_gifts g where g.id = gift_id and g.organizer_id = auth.uid()));

-- Vouchers: the organizer and the venue see them
create policy "organizer or venue sees voucher" on public.vouchers for select
  using (
    exists (select 1 from public.group_gifts g where g.id = gift_id and g.organizer_id = auth.uid())
    or exists (select 1 from public.catalog_items i join public.venues v on v.id = i.venue_id
               where i.id = item_id and v.owner_id = auth.uid())
  );

-- Public progress of a gift (total raised + how many paid) without revealing who paid what
create or replace function public.gift_progress(p_gift_id uuid)
returns table (raised_cents bigint, paid_count bigint)
language sql stable security definer set search_path = '' as $$
  select coalesce(sum(c.amount_cents), 0)::bigint, count(*)::bigint
  from public.contributions c
  where c.gift_id = p_gift_id and c.status = 'paid';
$$;

-- Create a profile automatically the first time someone signs in with Google
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (new.id, new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'avatar_url');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
