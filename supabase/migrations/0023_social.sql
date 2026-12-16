-- Light social layer: public profiles (@handle, birthday without year, wishlist),
-- "Remind me before their birthday" emails, Moments (photos the recipient shares after the gift)
-- and member-level perks paid by venues.

-- ---------- 1. Profiles: handle, bio, city, birthday (month + day only), public toggle ----------
alter table public.profiles
  add column if not exists handle text,
  add column if not exists bio text,
  add column if not exists city text,
  add column if not exists birth_month smallint,
  add column if not exists birth_day smallint,
  add column if not exists profile_public boolean not null default true;

alter table public.profiles
  add constraint profiles_handle_format check (handle ~ '^[a-z0-9_]{3,24}$'),
  add constraint profiles_bio_length check (char_length(bio) <= 280),
  add constraint profiles_city_length check (char_length(city) <= 80),
  add constraint profiles_birthday_valid check (
    (birth_month is null and birth_day is null)
    or (birth_month between 1 and 12 and birth_day between 1 and
        case when birth_month = 2 then 29 when birth_month in (4, 6, 9, 11) then 30 else 31 end)
  );

create unique index if not exists profiles_handle_key on public.profiles (handle);

-- Turns a name or email local part into a free handle: "Sofía López" -> "sofialopez", or "sofialopez_4821" if taken.
create or replace function public.make_handle(p_base text)
returns text language plpgsql volatile security definer set search_path = '' as $$
declare
  base text;
  candidate text;
  tries int := 0;
begin
  base := lower(translate(coalesce(p_base, ''), 'áàäâãéèëêíìïîóòöôõúùüûñçÁÀÄÂÃÉÈËÊÍÌÏÎÓÒÖÔÕÚÙÜÛÑÇ', 'aaaaaeeeeiiiiooooouuuuncaaaaaeeeeiiiiooooouuuunc'));
  base := regexp_replace(base, '[^a-z0-9_]', '', 'g');
  base := left(base, 18);
  if char_length(base) < 3 then base := 'salut' || base; end if;
  candidate := base;
  while exists (select 1 from public.profiles where handle = candidate) loop
    tries := tries + 1;
    candidate := left(base, 18) || '_' || lpad((floor(random() * 10000))::int::text, 4, '0');
    if tries > 50 then candidate := 'salut_' || substr(md5(random()::text), 1, 12); end if;
  end loop;
  return candidate;
end;
$$;
revoke execute on function public.make_handle(text) from public, anon, authenticated;

-- New profiles get a handle automatically (from the Google name, or the email before the @).
create or replace function public.set_profile_handle()
returns trigger language plpgsql security definer set search_path = '' as $$
declare em text;
begin
  if new.handle is null then
    if coalesce(new.full_name, '') = '' then
      select split_part(u.email, '@', 1) into em from auth.users u where u.id = new.id;
    end if;
    new.handle := public.make_handle(coalesce(nullif(new.full_name, ''), em, 'guest'));
  end if;
  return new;
end;
$$;
revoke execute on function public.set_profile_handle() from public, anon, authenticated;

drop trigger if exists profiles_set_handle on public.profiles;
create trigger profiles_set_handle before insert on public.profiles
  for each row execute function public.set_profile_handle();

-- Backfill existing profiles, one at a time so each sees the handles already taken.
do $$
declare r record;
begin
  for r in select p.id, p.full_name, u.email from public.profiles p left join auth.users u on u.id = p.id
           where p.handle is null order by p.created_at loop
    update public.profiles
      set handle = public.make_handle(coalesce(nullif(r.full_name, ''), split_part(r.email, '@', 1), 'guest'))
      where id = r.id;
  end loop;
end $$;

alter table public.profiles alter column handle set not null;

-- Is this profile public? (security definer: other tables' policies can ask without reading private profile rows)
create or replace function public.is_public_profile(p_profile_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select p.profile_public from public.profiles p where p.id = p_profile_id), false);
$$;
revoke execute on function public.is_public_profile(uuid) from public;
grant execute on function public.is_public_profile(uuid) to anon, authenticated;

-- ---------- 2. Wishlist ----------
create table public.wishlist_items (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  item_id uuid not null references public.catalog_items (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (profile_id, item_id)
);
create index if not exists wishlist_items_item_id_idx on public.wishlist_items (item_id);

alter table public.wishlist_items enable row level security;
create policy "wishlist visible to owner or when profile is public" on public.wishlist_items for select
  using ((select auth.uid()) = profile_id or public.is_public_profile(profile_id));
create policy "owner adds to wishlist" on public.wishlist_items for insert to authenticated
  with check ((select auth.uid()) = profile_id);
create policy "owner removes from wishlist" on public.wishlist_items for delete to authenticated
  using ((select auth.uid()) = profile_id);

-- ---------- 3. Birthday reminders (emails are private: no public policies, server only) ----------
create table public.birthday_reminders (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  email text not null check (char_length(email) <= 254),
  created_at timestamptz not null default now(),
  last_sent_year int,
  unique (profile_id, email)
);
alter table public.birthday_reminders enable row level security;
-- (No policies on purpose: only the service role, in server actions and the daily cron, reads or writes it.)

-- ---------- 4. Moments: the recipient's photo after the experience ----------
create table public.moments (
  id uuid primary key default gen_random_uuid(),
  voucher_id uuid not null unique references public.vouchers (id) on delete cascade,
  photo_path text not null,
  caption text check (char_length(caption) <= 280),
  visibility text not null default 'public' check (visibility in ('public', 'givers', 'private')),
  created_at timestamptz not null default now()
);
create index if not exists moments_public_created_idx on public.moments (created_at desc) where visibility = 'public';

alter table public.moments enable row level security;
create policy "public moments are public" on public.moments for select using (visibility = 'public');
-- Writes only through the server (admin client) after it checks the claim cookie and that the experience happened.

-- Photos: public URLs (random, unguessable file names). No list/select policy so nobody can enumerate files;
-- uploads only with the service role.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('moments-photos', 'moments-photos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

-- ---------- 5. Member-level perks, paid by the venue (never Salut credit) ----------
create table public.venue_perks (
  id uuid primary key default gen_random_uuid(),
  venue_id uuid not null references public.venues (id) on delete cascade,
  min_level text not null check (min_level in ('habitue', 'maison')),
  title text not null check (char_length(title) between 3 and 120),
  created_at timestamptz not null default now()
);
create index if not exists venue_perks_venue_id_idx on public.venue_perks (venue_id);

alter table public.venue_perks enable row level security;
create policy "perks are public" on public.venue_perks for select using (true);
create policy "venue owner adds perks" on public.venue_perks for insert to authenticated
  with check (exists (select 1 from public.venues v where v.id = venue_id and v.owner_id = (select auth.uid())));
create policy "venue owner edits perks" on public.venue_perks for update to authenticated
  using (exists (select 1 from public.venues v where v.id = venue_id and v.owner_id = (select auth.uid())))
  with check (exists (select 1 from public.venues v where v.id = venue_id and v.owner_id = (select auth.uid())));
create policy "venue owner removes perks" on public.venue_perks for delete to authenticated
  using (exists (select 1 from public.venues v where v.id = venue_id and v.owner_id = (select auth.uid())));

-- Sample perks (offered and paid by each venue)
insert into public.venue_perks (venue_id, min_level, title)
select v.id, p.min_level, p.title
from (values
  ('Maison Laurent Chef''s Table', 'habitue', 'Welcome glass of champagne'),
  ('Maison Laurent Chef''s Table', 'maison', 'Private tasting with the chef'),
  ('Hudson Thermal Spa', 'habitue', 'Priority booking on weekends'),
  ('Hudson Thermal Spa', 'maison', 'Complimentary 15-minute scalp ritual'),
  ('Club de Vinos Palermo', 'habitue', 'Welcome glass of sparkling wine'),
  ('Finca Cumbre Andina', 'maison', 'Private barrel tasting with the winemaker'),
  ('Spa Alvear Gardens', 'habitue', 'Priority booking on weekends')
) as p(venue_name, min_level, title)
join public.venues v on v.name = p.venue_name;
