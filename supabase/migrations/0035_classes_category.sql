-- A tango lesson, a perfume atelier or a cooking class aren't "dining" or "to keep": they get their own type, "Classes".
-- ("To keep" is now only physical pieces.)
alter table public.catalog_items drop constraint if exists catalog_items_category_check;
alter table public.catalog_items add constraint catalog_items_category_check check (category = any (array['spa','dining','wine','sky','outdoors','classes','keep']));
update public.catalog_items
  set category = 'classes', occasions = array['birthday','anniversary','farewell','thanks','team']
  where slug in ('tango-class-and-milonga','make-your-own-perfume','cooking-class-with-the-chef-for-four','asado-masterclass');
