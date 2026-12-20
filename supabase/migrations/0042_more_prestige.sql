-- Dec 20, "Las 4" (Franco): more gifts in the top tier, Prestige. Six private, whole-group versions at venues
-- already on Salut. Photos come from those venues' own galleries (each photo moves, so every photo stays unique).
create temporary table new_prestige (src text, slug text, title text, description text, includes text[], price int, pp int, guests int, min_g int, max_g int,
  category text, occasions text[], photo text, gal text[], details jsonb) on commit drop;

insert into new_prestige values
('sunset-sail-on-the-hudson', 'private-yacht-charter-at-sunset', 'Private yacht charter at sunset',
 'The whole yacht for your group: a captain, a private chef on board and champagne as Manhattan lights up.',
 array['Yacht and captain, just your group', 'Chef''s dinner on board', 'Champagne'], 190000, 25000, 6, 2, 10, 'outdoors',
 array['birthday','anniversary','wedding','farewell','team'],
 'https://images.pexels.com/photos/9736267/pexels-photo-9736267.jpeg', array['https://images.pexels.com/photos/9736262/pexels-photo-9736262.jpeg'],
 '{"duration":"About 3 hours","best_for":"Big birthdays, weddings, farewells","dress":"Smart, flat shoes on deck","steps":[{"title":"All aboard","text":"Champagne as you leave the marina, the yacht is yours."},{"title":"Dinner at sea","text":"A private chef serves dinner on deck."},{"title":"Skyline at night","text":"Sail past the Statue of Liberty as the city lights up."}]}'),
('omakase-counter-nyc', 'whole-omakase-counter', 'The whole omakase counter, just your group',
 'The chef closes the counter for you: a private omakase for your group only, with a sake pairing.',
 array['The whole counter, private', 'Chef''s omakase', 'Sake pairing'], 240000, 28000, 8, 6, 10, 'dining',
 array['birthday','anniversary','farewell','thanks','team'],
 'https://images.pexels.com/photos/27581083/pexels-photo-27581083.jpeg', array['https://images.pexels.com/photos/30941217/pexels-photo-30941217.jpeg'],
 '{"duration":"About 2.5 hours","best_for":"Groups of friends, team celebrations","dress":"Smart casual","steps":[{"title":"Doors closed","text":"No other guests tonight: the counter is yours."},{"title":"Omakase","text":"Course after course, made in front of you by the chef."},{"title":"Sake pairing","text":"A sake chosen for each part of the meal."}]}'),
('spa-day-for-two-nyc', 'private-spa-suite-for-the-day', 'Private spa suite for the day',
 'A private suite with its own thermal pools for your group, a massage each and a champagne lunch.',
 array['Private suite and pools', 'A massage each', 'Champagne lunch'], 160000, 38000, 4, 2, 6, 'spa',
 array['birthday','wedding','anniversary','thanks'],
 'https://images.pexels.com/photos/19695971/pexels-photo-19695971.jpeg', array['https://images.pexels.com/photos/7233272/pexels-photo-7233272.jpeg'],
 '{"duration":"A full day","best_for":"Bachelorettes, best friends, big birthdays","dress":"Robe and slippers provided","steps":[{"title":"Your suite","text":"A private suite and thermal pools, only for your group."},{"title":"Massages","text":"A 60-minute massage for each of you."},{"title":"Champagne lunch","text":"Lunch served in the suite."}]}'),
('winery-day-and-night-mendoza', 'harvest-weekend-at-the-finca', 'Harvest weekend at the finca',
 'Two nights at the finca under the Andes, a private harvest morning in the vineyard and a barrel tasting with the winemaker.',
 array['2 nights at the finca', 'Private harvest with the winemaker', 'Barrel tasting', 'All meals with wine'], 120000, 55000, 2, 2, 8, 'wine',
 array['anniversary','wedding','birthday'],
 'https://images.pexels.com/photos/38307186/pexels-photo-38307186.jpeg', array['https://images.pexels.com/photos/14943491/pexels-photo-14943491.jpeg'],
 '{"duration":"2 nights","best_for":"Anniversaries, honeymoons","dress":"Comfortable, layers for the Andes","steps":[{"title":"Arrive at the finca","text":"Your room faces the vineyard and the Andes."},{"title":"Harvest morning","text":"Pick grapes with the winemaker, then taste from the barrel."},{"title":"Dinners by the fire","text":"Every meal paired with the finca''s best wines."}]}'),
('tigre-delta-boat-day', 'private-launch-and-chef-on-the-delta', 'Private launch on the Delta with a chef on board',
 'A classic wooden launch just for your group, a chef cooking on board and a stop at a private island house.',
 array['Private wooden launch', 'Chef on board', 'Private island stop', 'Wine and champagne'], 90000, 13000, 6, 2, 10, 'outdoors',
 array['birthday','farewell','team','thanks'],
 'https://images.pexels.com/photos/4881796/pexels-photo-4881796.jpeg', array['https://images.pexels.com/photos/37023865/pexels-photo-37023865.jpeg'],
 '{"duration":"A full day","best_for":"Groups of friends, farewells","dress":"Casual, sun hat","steps":[{"title":"Set sail","text":"Board the wooden launch in Tigre, just your group."},{"title":"Lunch on board","text":"A chef cooks while you cruise the rivers."},{"title":"Island house","text":"A swim and sunset at a private island house."}]}'),
('puerta-cerrada-dinner', 'whole-closed-door-house', 'The whole closed-door house for your group',
 'The chef''s house in Palermo, closed for you: a private tasting menu for your group with wine pairing.',
 array['The whole house, private', 'Tasting menu', 'Wine pairing'], 95000, 8500, 10, 6, 14, 'dining',
 array['birthday','farewell','thanks','team','wedding'],
 'https://images.pexels.com/photos/30844295/pexels-photo-30844295.jpeg', array['https://images.pexels.com/photos/5864599/pexels-photo-5864599.jpeg'],
 '{"duration":"About 3 hours","best_for":"Big birthdays, farewells, teams","dress":"Smart casual","steps":[{"title":"The house is yours","text":"No other tables: the chef cooks only for your group."},{"title":"Tasting menu","text":"Seven courses with Argentine ingredients."},{"title":"Wine pairing","text":"A wine chosen for every course."}]}');

insert into public.catalog_items (slug, kind, tier, title, description, includes, city, country, price_cents, guests, price_per_person_cents,
  min_guests, max_guests, photo_url, category, occasions, gallery, venue_id, details, active)
select n.slug, 'experience', 'prestige', n.title, n.description, n.includes, s.city, s.country, n.price, n.guests, n.pp,
  n.min_g, n.max_g, n.photo, n.category, n.occasions, n.gal, s.venue_id, n.details || jsonb_build_object('area', s.details->>'area'), true
from new_prestige n join public.catalog_items s on s.slug = n.src
where not exists (select 1 from public.catalog_items x where x.slug = n.slug);

-- Take the moved photos out of the source galleries
update public.catalog_items s set gallery = array(select g from unnest(s.gallery) g where g <> all (n.gal) and g <> n.photo)
from new_prestige n where s.slug = n.src;
