-- Fix: inside the policy, "name" was read as venues.name instead of the file name.
-- Write objects.name explicitly. Also allow reading the (public) photos, which uploads need.
drop policy "venue owner uploads item photos" on storage.objects;
drop policy "venue owner updates item photos" on storage.objects;

create policy "venue owner uploads item photos" on storage.objects for insert to authenticated
  with check (
    bucket_id = 'catalog-photos'
    and exists (
      select 1 from public.catalog_items i join public.venues v on v.id = i.venue_id
      where i.id::text = (storage.foldername(objects.name))[1] and v.owner_id = auth.uid()
    )
  );

create policy "venue owner updates item photos" on storage.objects for update to authenticated
  using (
    bucket_id = 'catalog-photos'
    and exists (
      select 1 from public.catalog_items i join public.venues v on v.id = i.venue_id
      where i.id::text = (storage.foldername(objects.name))[1] and v.owner_id = auth.uid()
    )
  );

create policy "catalog photos are public" on storage.objects for select
  using (bucket_id = 'catalog-photos');
