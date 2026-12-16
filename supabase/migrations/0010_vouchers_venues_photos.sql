-- Step 7: vouchers with extra credit, venues can add items and update vouchers,
-- a Storage bucket for the recipient's photo, and extra formats so a gift can be changed at the same venue.
alter table public.vouchers add column extra_credit_cents integer not null default 0 check (extra_credit_cents >= 0);
alter table public.vouchers add column original_item_id uuid references public.catalog_items (id);

create policy "owner adds items" on public.catalog_items for insert to authenticated
  with check (exists (select 1 from public.venues v where v.id = venue_id and v.owner_id = auth.uid()));

create policy "venue updates its vouchers" on public.vouchers for update to authenticated
  using (exists (select 1 from public.catalog_items i join public.venues v on v.id = i.venue_id
                 where i.id = item_id and v.owner_id = auth.uid()));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('gift-photos', 'gift-photos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']);

create policy "gift photos are public" on storage.objects for select using (bucket_id = 'gift-photos');
create policy "organizer uploads gift photo" on storage.objects for insert to authenticated
  with check (bucket_id = 'gift-photos' and exists (
    select 1 from public.group_gifts g where g.id::text = (storage.foldername(objects.name))[1] and g.organizer_id = auth.uid()));

-- Extra formats at the same venues (sample data)
insert into public.catalog_items (slug, venue_id, kind, tier, title, description, includes, city, country, price_cents, guests, photo_url)
select v.slug, b.venue_id, 'experience', v.tier, v.title, v.description, v.includes, b.city, b.country, v.price_cents, v.guests, b.photo_url
from (values
  ('spa-day-for-four-nyc', 'spa-day-for-two-nyc', 'grand_cru', 'Spa day for four', 'The full spa day for four friends: thermal circuit, a massage each and lunch together.', array['Thermal circuit','60-min massage each','Lunch for four','Robes and slippers'], 82000, 4),
  ('spa-morning-for-one-nyc', 'spa-day-for-two-nyc', 'brut', 'Spa morning for one', 'A quiet morning alone: thermal circuit and a 90-minute signature massage.', array['Thermal circuit','90-min massage','Tea ritual'], 26000, 1),
  ('tasting-menu-for-four-nyc', 'tasting-menu-for-two-nyc', 'reserve', 'Tasting menu for four', 'Seven courses at the chef''s table for four, with wine pairing.', array['7-course menu','Wine pairing','Tax and tip included'], 46000, 4),
  ('spa-day-for-four-buenos-aires', 'spa-day-for-two-buenos-aires', 'reserve', 'Spa day for four', 'Thermal pools, a massage each and lunch for four in Recoleta.', array['Thermal pools','50-min massage each','Lunch for four'], 34000, 4)
) as v(slug, base_slug, tier, title, description, includes, price_cents, guests)
join public.catalog_items b on b.slug = v.base_slug;
