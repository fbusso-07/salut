-- Supabase Storage: public bucket for catalog photos. Files live at <catalog_item_id>/<file>.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('catalog-photos', 'catalog-photos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']);

-- Only the owner of the venue that sells an item can upload or replace that item's photos.
create policy "venue owner uploads item photos" on storage.objects for insert to authenticated
  with check (
    bucket_id = 'catalog-photos'
    and exists (
      select 1 from public.catalog_items i join public.venues v on v.id = i.venue_id
      where i.id::text = (storage.foldername(name))[1] and v.owner_id = auth.uid()
    )
  );

create policy "venue owner updates item photos" on storage.objects for update to authenticated
  using (
    bucket_id = 'catalog-photos'
    and exists (
      select 1 from public.catalog_items i join public.venues v on v.id = i.venue_id
      where i.id::text = (storage.foldername(name))[1] and v.owner_id = auth.uid()
    )
  );
