-- Better main photos for 4 of the new Prestige gifts, after looking at them on the live site
-- (swapped within the same venues' photos, so every photo stays unique).
create or replace function pg_temp.px(id text) returns text language sql as $$ select 'https://images.pexels.com/photos/' || id || '/pexels-photo-' || id || '.jpeg' $$;

update public.catalog_items set photo_url = pg_temp.px('9736262'), gallery = array[pg_temp.px('9736267')] where slug = 'private-yacht-charter-at-sunset';
update public.catalog_items set gallery = array[pg_temp.px('424254'), pg_temp.px('29143615')] where slug = 'sunset-sail-on-the-hudson';

update public.catalog_items set photo_url = pg_temp.px('41022913'), gallery = array[pg_temp.px('31286782')] where slug = 'whole-omakase-counter';
update public.catalog_items set gallery = array[pg_temp.px('27581083'), pg_temp.px('30941217')] where slug = 'omakase-counter-nyc';

update public.catalog_items set photo_url = pg_temp.px('36699743'), gallery = array[pg_temp.px('36699747')] where slug = 'private-launch-and-chef-on-the-delta';
update public.catalog_items set gallery = array[pg_temp.px('4881796'), pg_temp.px('37023865')] where slug = 'tigre-delta-boat-day';

update public.catalog_items set photo_url = pg_temp.px('20151743'), gallery = array[pg_temp.px('38307186')] where slug = 'harvest-weekend-at-the-finca';
update public.catalog_items set gallery = array[pg_temp.px('20151747'), pg_temp.px('14943491')] where slug = 'winery-day-and-night-mendoza';
