-- Free "how many people" selector. Each experience has a base price for `guests` people,
-- a price per extra person and a min/max. Price for n = price_cents + (n - guests) * price_per_person_cents.
alter table public.catalog_items
  add column if not exists price_per_person_cents integer check (price_per_person_cents > 0),
  add column if not exists min_guests integer not null default 1 check (min_guests >= 1),
  add column if not exists max_guests integer check (max_guests >= 1);
alter table public.vouchers add column if not exists guests integer check (guests >= 1);

-- The fixed-size copies are no longer needed: the selector replaces them.
update public.catalog_items set active = false where slug in (
  'polo-day-for-two','polo-day-for-eight','winery-day-for-one','winery-day-for-four',
  'private-chef-dinner-for-two','private-chef-dinner-for-twelve','sunrise-balloon-flight-for-one','sunrise-balloon-flight-for-four',
  'malbec-tasting-for-one','malbec-tasting-for-four','spa-day-for-one-buenos-aires','spa-day-for-four-buenos-aires',
  'tasting-menu-for-one-nyc','tasting-menu-for-four-nyc','spa-day-for-four-nyc');
alter table public.catalog_items drop column if exists family;

-- Experiences: price per person (rounded up to US$5), 1 to 8 people by default.
update public.catalog_items
set price_per_person_cents = ceil(price_cents::numeric / guests / 500) * 500,
    min_guests = 1, max_guests = 8,
    title = regexp_replace(title, ' for (one|two|four|six|eight|twelve)$', '')
where kind = 'experience';

update public.catalog_items set min_guests = 2, max_guests = 2 where slug in ('couples-massage-suite-nyc','couples-massage-and-tea-buenos-aires','private-balloon-flight-for-two');
update public.catalog_items set max_guests = 6 where slug in ('sunrise-balloon-flight','sunset-balloon-and-dinner-for-two');
update public.catalog_items set min_guests = 2, max_guests = 14 where slug = 'private-chef-dinner-at-home';
update public.catalog_items set max_guests = 12 where slug in ('polo-day-at-an-estancia','ride-and-asado-for-two');
update public.catalog_items set max_guests = 1 where slug = 'spa-morning-for-one-nyc';

-- Existing vouchers keep the size they were bought with.
update public.vouchers v set guests = i.guests from public.catalog_items i where i.id = v.item_id and v.guests is null;
