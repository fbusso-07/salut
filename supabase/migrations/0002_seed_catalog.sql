-- Sample catalog for the demo. Venue names are invented examples, not real businesses.
insert into public.venues (name, city, country, description, verified) values
  ('Maison Laurent Chef''s Table', 'New York', 'US', 'Seven-course chef''s table in the West Village.', true),
  ('Hudson Thermal Spa', 'New York', 'US', 'Thermal circuit and massage suites by the river.', true),
  ('Catskill Sky Balloons', 'Hudson Valley', 'US', 'Sunrise balloon flights over the Hudson Valley.', true),
  ('Atelier Privé Chefs', 'New York', 'US', 'Private chefs who cook a custom menu at your home.', true),
  ('Club de Vinos Palermo', 'Buenos Aires', 'AR', 'Intimate Malbec bar in Palermo Soho.', true),
  ('Spa Alvear Gardens', 'Buenos Aires', 'AR', 'Day spa with thermal pools in Recoleta.', true),
  ('Finca Cumbre Andina', 'Mendoza', 'AR', 'Family winery at the foot of the Andes.', true),
  ('Estancia El Ombú Dorado', 'Buenos Aires province', 'AR', 'Historic estancia with a polo field, one hour from the city.', true),
  ('Maison Salut Selection', 'New York', 'US', 'Premium pieces chosen and wrapped by Salut.', true),
  ('Maison Salut Selección', 'Buenos Aires', 'AR', 'Premium pieces chosen and wrapped by Salut.', true);

insert into public.catalog_items (slug, venue_id, kind, tier, title, description, includes, city, country, price_cents, guests)
select v.slug, ve.id, v.kind, v.tier, v.title, v.description, v.includes, ve.city, ve.country, v.price_cents, v.guests
from (values
  ('tasting-menu-for-two-nyc', 'Maison Laurent Chef''s Table', 'experience', 'brut', 'Tasting menu for two',
   'Seven courses at the chef''s table, with the chef explaining every dish.', array['7-course menu','Wine pairing','Tax and tip included'], 24000, 2),
  ('spa-day-for-two-nyc', 'Hudson Thermal Spa', 'experience', 'reserve', 'Spa day for two',
   'A full day of calm: thermal circuit, a massage each and lunch on the terrace.', array['Thermal circuit','60-min massage each','Lunch','Robe and slippers'], 42000, 2),
  ('sunrise-balloon-flight', 'Catskill Sky Balloons', 'experience', 'grand_cru', 'Sunrise hot-air balloon flight',
   'Float over the Hudson Valley at sunrise, then a champagne breakfast after landing.', array['1-hour flight','Champagne breakfast','Flight certificate'], 98000, 2),
  ('private-chef-dinner-at-home', 'Atelier Privé Chefs', 'experience', 'prestige', 'Private chef dinner at home',
   'A chef designs a menu for the birthday person and cooks it at home for six guests.', array['Custom 5-course menu','Wine pairing','Service and cleanup'], 180000, 6),
  ('malbec-tasting-palermo', 'Club de Vinos Palermo', 'experience', 'brut', 'Malbec tasting and dinner for two',
   'Five Malbecs guided by a sommelier, followed by dinner at the bar.', array['5-wine tasting','Dinner','Sommelier'], 9500, 2),
  ('spa-day-for-two-buenos-aires', 'Spa Alvear Gardens', 'experience', 'reserve', 'Spa day for two',
   'Thermal pools, a massage each and a light lunch in Recoleta.', array['Thermal pools','50-min massage each','Lunch'], 18000, 2),
  ('mendoza-winery-day', 'Finca Cumbre Andina', 'experience', 'grand_cru', 'Winery day in Mendoza',
   'A private tour of the vineyard, barrel tasting and a long lunch facing the Andes.', array['Private tour','Barrel tasting','4-course lunch','Hotel transfer'], 42000, 2),
  ('polo-day-at-an-estancia', 'Estancia El Ombú Dorado', 'experience', 'prestige', 'Polo day at an estancia',
   'A polo lesson, a horseback ride and a traditional asado for four.', array['Polo lesson','Horseback ride','Asado and wine','Transfer from the city'], 75000, 4),
  ('champagne-and-crystal-set', 'Maison Salut Selection', 'product', 'brut', 'Champagne and crystal set',
   'A vintage bottle and two hand-cut crystal flutes, gift-wrapped.', array['Vintage champagne','2 crystal flutes','Card with every friend''s name'], 22000, 1),
  ('cashmere-robe', 'Maison Salut Selection', 'product', 'reserve', 'Cashmere robe',
   'Pure cashmere in ivory, made to last for years.', array['100% cashmere','Gift box','Card with every friend''s name'], 42000, 1),
  ('leather-weekender-bag', 'Maison Salut Selection', 'product', 'grand_cru', 'Leather weekender bag',
   'Full-grain leather, with initials stamped in gold.', array['Full-grain leather','Gold initials','Card with every friend''s name'], 89000, 1),
  ('fine-swiss-watch', 'Maison Salut Selection', 'product', 'prestige', 'Fine Swiss watch',
   'Engraved on the back with a line from the group.', array['Swiss automatic movement','Engraving','Card with every friend''s name'], 190000, 1),
  ('malbec-and-alfajores-box', 'Maison Salut Selección', 'product', 'brut', 'Premium Malbec gift box',
   'A reserve Malbec, artisan alfajores and a leather wine carrier.', array['Reserve Malbec','Artisan alfajores','Leather carrier'], 8000, 1),
  ('argentine-leather-weekender', 'Maison Salut Selección', 'product', 'reserve', 'Argentine leather weekender',
   'Hand-stitched Argentine leather, made in Buenos Aires.', array['Hand-stitched leather','Initials','Gift box'], 24000, 1)
) as v(slug, venue_name, kind, tier, title, description, includes, price_cents, guests)
join public.venues ve on ve.name = v.venue_name;
