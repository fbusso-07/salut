-- Photo gallery on the gift page (like Airbnb): up to 4 extra photos besides the main one
alter table public.catalog_items add column if not exists gallery text[] not null default '{}';
alter table public.catalog_items add constraint catalog_items_gallery_max check (cardinality(gallery) <= 4);
