-- "family" groups the sizes of the same experience (spa for 1, 2, 4...).
-- Change my gift shows: fewer people / more people (same family) and something different (other families) at the same venue.
alter table public.catalog_items add column if not exists family text;
update public.catalog_items set family = slug where family is null;

update public.catalog_items set family = 'polo' where slug in ('polo-day-at-an-estancia','polo-day-for-eight');
update public.catalog_items set family = 'winery-day' where slug in ('mendoza-winery-day','winery-day-and-night-mendoza');
update public.catalog_items set family = 'private-chef' where slug in ('private-chef-dinner-at-home','private-chef-dinner-for-twelve');
update public.catalog_items set family = 'balloon' where slug in ('sunrise-balloon-flight','private-balloon-flight-for-two');
update public.catalog_items set family = 'malbec-tasting' where slug in ('malbec-tasting-palermo','malbec-tasting-for-four');
update public.catalog_items set family = 'spa-alvear' where slug in ('spa-day-for-two-buenos-aires','spa-day-for-four-buenos-aires');
update public.catalog_items set family = 'tasting-menu' where slug in ('tasting-menu-for-two-nyc','tasting-menu-for-four-nyc');
update public.catalog_items set family = 'spa-hudson' where slug in ('spa-day-for-two-nyc','spa-day-for-four-nyc','spa-morning-for-one-nyc');

-- New sizes and new experiences, copying venue, city, country and photo from a base item.
insert into public.catalog_items (slug, family, venue_id, kind, tier, title, description, includes, city, country, price_cents, guests, photo_url)
select v.slug, v.family, b.venue_id, 'experience', v.tier, v.title, v.description, v.includes, b.city, b.country, v.price_cents, v.guests, b.photo_url
from (values
  ('polo-day-for-two', 'polo', 'polo-day-at-an-estancia', 'grand_cru', 'Polo day for two', 'The estancia polo day for a couple: lesson, ride and asado.', array['Polo lesson','Horseback ride','Asado and wine','Transfer from the city'], 42000, 2),
  ('ride-and-asado-for-two', 'ride-and-asado', 'polo-day-at-an-estancia', 'reserve', 'Horseback ride and asado for two', 'A calm afternoon riding through the estancia, then a long asado.', array['2-hour ride','Asado and wine','Transfer from the city'], 22000, 2),
  ('winery-day-for-one', 'winery-day', 'mendoza-winery-day', 'reserve', 'Winery day for one', 'The full winery day, for a solo trip to Mendoza.', array['Private tour','Barrel tasting','4-course lunch','Hotel transfer'], 23000, 1),
  ('winery-day-for-four', 'winery-day', 'mendoza-winery-day', 'prestige', 'Winery day for four', 'The winery day for two couples or four friends.', array['Private tour','Barrel tasting','4-course lunch','Hotel transfer'], 80000, 4),
  ('blend-your-wine-for-two', 'blend-your-wine', 'mendoza-winery-day', 'grand_cru', 'Blend your own wine for two', 'Work with the winemaker to blend and bottle your own Malbec.', array['Blending workshop','Your own labeled bottles','Lunch'], 26000, 2),
  ('private-chef-dinner-for-two', 'private-chef', 'private-chef-dinner-at-home', 'grand_cru', 'Private chef dinner for two', 'An intimate 5-course dinner at home for two.', array['Custom 5-course menu','Wine pairing','Service and cleanup'], 75000, 2),
  ('cooking-class-with-the-chef-for-four', 'cooking-class', 'private-chef-dinner-at-home', 'reserve', 'Cooking class with the chef for four', 'Cook a 3-course menu at home with the chef, then eat it together.', array['3-hour class','All ingredients','Recipes to keep'], 52000, 4),
  ('sunrise-balloon-flight-for-one', 'balloon', 'sunrise-balloon-flight', 'reserve', 'Sunrise balloon flight for one', 'A seat in the sunrise flight over the Hudson Valley.', array['1-hour flight','Champagne breakfast','Flight certificate'], 49000, 1),
  ('sunrise-balloon-flight-for-four', 'balloon', 'sunrise-balloon-flight', 'prestige', 'Sunrise balloon flight for four', 'The sunrise flight for four friends.', array['1-hour flight','Champagne breakfast','Flight certificate'], 190000, 4),
  ('sunset-balloon-and-dinner-for-two', 'sunset-balloon', 'sunrise-balloon-flight', 'grand_cru', 'Sunset balloon flight and dinner for two', 'Fly at golden hour, then dinner on the farm.', array['1-hour sunset flight','Farm dinner','Flight certificate'], 125000, 2),
  ('malbec-tasting-for-one', 'malbec-tasting', 'malbec-tasting-palermo', 'brut', 'Malbec tasting and dinner for one', 'A seat at the sommelier''s table, with dinner.', array['5-wine tasting','Dinner','Sommelier'], 6000, 1),
  ('wine-and-empanadas-class-for-two', 'empanadas-class', 'malbec-tasting-palermo', 'brut', 'Wine and empanadas class for two', 'Learn to make empanadas and pair them with three wines.', array['Cooking class','3 wines','Recipes to keep'], 8500, 2),
  ('spa-day-for-one-buenos-aires', 'spa-alvear', 'spa-day-for-two-buenos-aires', 'brut', 'Spa day for one', 'The spa day, just for you.', array['Thermal circuit','60-min massage','Tea and pastries'], 10000, 1),
  ('couples-massage-and-tea-buenos-aires', 'couples-massage', 'spa-day-for-two-buenos-aires', 'reserve', 'Couples massage and tea for two', 'A massage side by side, then tea in the garden.', array['60-min couples massage','Afternoon tea'], 13000, 2),
  ('tasting-menu-for-one-nyc', 'tasting-menu', 'tasting-menu-for-two-nyc', 'brut', 'Tasting menu for one at the counter', 'The tasting menu at the chef''s counter, for one.', array['8-course tasting menu','Wine pairing'], 15000, 1),
  ('wine-pairing-masterclass-for-two-nyc', 'wine-masterclass', 'tasting-menu-for-two-nyc', 'brut', 'Wine pairing masterclass for two', 'The sommelier teaches you to pair wine and food, with bites from the kitchen.', array['90-min class','6 wines','Bites from the kitchen'], 28000, 2),
  ('couples-massage-suite-nyc', 'couples-massage-nyc', 'spa-day-for-two-nyc', 'reserve', 'Couples massage suite for two', 'A private suite with massages side by side and a bath.', array['90-min couples massage','Private bath','Champagne'], 52000, 2)
) as v(slug, family, base_slug, tier, title, description, includes, price_cents, guests)
join public.catalog_items b on b.slug = v.base_slug
on conflict (slug) do nothing;
