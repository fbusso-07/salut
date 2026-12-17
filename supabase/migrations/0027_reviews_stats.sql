-- Verified reviews: ONLY the person who received and lived the gift can write one (checked in the server action:
-- claimed voucher + experience already happened). One review per voucher. Everyone can read them.
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  voucher_id uuid not null unique references public.vouchers (id) on delete cascade,
  item_id uuid not null references public.catalog_items (id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  body text check (char_length(body) <= 400),
  author_first text not null check (char_length(author_first) <= 40),
  created_at timestamptz not null default now()
);
alter table public.reviews enable row level security;
create policy "reviews are public" on public.reviews for select using (true);
-- No insert/update policy: writes go through the server (admin client) after the checks above.
create index if not exists reviews_item_idx on public.reviews (item_id, created_at desc);

-- Public numbers per gift (no personal data): how many group gifts chose it, average stars, number of reviews.
-- Security definer so visitors get the totals without reading group_gifts rows.
create or replace function public.item_stats()
returns table (item_id uuid, gifts_count bigint, avg_rating numeric, reviews_count bigint)
language sql stable security definer set search_path = public as $$
  select ci.id,
         (select count(*) from group_gifts g where g.winning_item_id = ci.id and g.status in ('funded', 'redeemed')),
         (select round(avg(r.rating)::numeric, 1) from reviews r where r.item_id = ci.id),
         (select count(*) from reviews r where r.item_id = ci.id)
  from catalog_items ci where ci.active;
$$;
revoke all on function public.item_stats() from public;
grant execute on function public.item_stats() to anon, authenticated;
