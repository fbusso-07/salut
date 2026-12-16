-- A second format for venues that only had one gift, so "Change my gift" always has options.
insert into public.catalog_items (slug, venue_id, kind, tier, title, description, includes, city, country, price_cents, guests, photo_url)
select v.slug, b.venue_id, 'experience', v.tier, v.title, v.description, v.includes, b.city, b.country, v.price_cents, v.guests, b.photo_url
from (values
  ('polo-day-for-eight', 'polo-day-at-an-estancia', 'prestige', 'Polo day for eight', 'The full estancia polo day for a bigger group: lesson, ride, asado and the afternoon in the countryside.', array['Polo lesson','Horseback ride','Asado and wine','Transfer from the city'], 140000, 8),
  ('winery-day-and-night-mendoza', 'mendoza-winery-day', 'prestige', 'Winery day + night at the finca', 'The winery day, then dinner and a night at the finca with the Andes at sunrise.', array['Private tour','Barrel tasting','4-course lunch','Dinner and one night','Hotel transfer'], 68000, 2),
  ('private-chef-dinner-for-twelve', 'private-chef-dinner-at-home', 'prestige', 'Private chef dinner for twelve', 'The private chef experience for a big celebration at home.', array['Custom 5-course menu','Wine pairing','Service and cleanup'], 320000, 12),
  ('private-balloon-flight-for-two', 'sunrise-balloon-flight', 'prestige', 'Private balloon flight for two', 'The whole basket just for the two of you at sunrise.', array['Private 1-hour flight','Champagne breakfast','Flight certificate'], 160000, 2),
  ('malbec-tasting-for-four', 'malbec-tasting-palermo', 'reserve', 'Malbec tasting and dinner for four', 'The Palermo tasting and dinner for two couples or four friends.', array['5-wine tasting','Dinner','Sommelier'], 18000, 4)
) as v(slug, base_slug, tier, title, description, includes, price_cents, guests)
join public.catalog_items b on b.slug = v.base_slug
on conflict (slug) do nothing;
