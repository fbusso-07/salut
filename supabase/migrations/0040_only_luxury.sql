-- Franco's rule (Dec 20): every experience and keepsake must be luxury, not just affordable.
-- The 6 items that felt ordinary become private / premium versions. Slugs stay so old links keep working.

update public.catalog_items set
  title = 'Private empanada masterclass with Gran Reserva wines',
  description = 'A chef teaches just your group in a private wine cellar, then you taste what you made with three Gran Reserva wines chosen by a sommelier.',
  includes = array['Private chef, your group only', '3 Gran Reserva wines', 'Sommelier pairing', 'Recipes to keep'],
  price_cents = 15000, price_per_person_cents = 7500, tier = 'reserve',
  details = details || jsonb_build_object(
    'dress', 'Smart casual',
    'best_for', 'Birthdays, small celebrations',
    'duration', 'About 3 hours',
    'steps', jsonb_build_array(
      jsonb_build_object('title', 'Welcome in the cellar', 'text', 'A glass of sparkling wine and the story of the empanada, region by region.'),
      jsonb_build_object('title', 'Your private class', 'text', 'The chef teaches only your group: dough, fillings and the repulgue fold.'),
      jsonb_build_object('title', 'Gran Reserva pairing', 'text', 'A sommelier pours three Gran Reserva wines with what you made.')))
where slug = 'wine-and-empanadas-class-for-two';

update public.catalog_items set
  title = 'Private tango class and VIP milonga night',
  description = 'A private lesson with a professional tango couple, dinner at a classic San Telmo table, then a reserved table with champagne at a real milonga.',
  includes = array['Private class with a pro couple', 'Dinner', 'Reserved milonga table', 'Champagne'],
  price_cents = 15000, price_per_person_cents = 7500, tier = 'reserve',
  details = details || jsonb_build_object(
    'steps', jsonb_build_array(
      jsonb_build_object('title', 'Private class', 'text', 'A professional tango couple, just for you. No experience needed.'),
      jsonb_build_object('title', 'Dinner', 'text', 'A classic San Telmo table, with wine.'),
      jsonb_build_object('title', 'VIP milonga', 'text', 'A reserved table by the dance floor and a bottle of champagne.')))
where slug = 'tango-class-and-milonga';

update public.catalog_items set
  title = 'Private asado with a master parrillero',
  description = 'A master parrillero lights the fire for your group only, with premium cuts like ojo de bife and wagyu, paired with Gran Reserva Malbec.',
  includes = array['Private session, your group only', 'Premium and wagyu cuts', 'Gran Reserva Malbec'],
  price_cents = 16000, price_per_person_cents = 8000, tier = 'reserve',
  details = details || jsonb_build_object(
    'best_for', 'Birthdays, farewells, groups of friends',
    'steps', jsonb_build_array(
      jsonb_build_object('title', 'Fire and cuts', 'text', 'The parrillero shows you the fire and the premium cuts, wagyu included.'),
      jsonb_build_object('title', 'Hands on', 'text', 'You grill next to the master, at your own private parrilla.'),
      jsonb_build_object('title', 'The feast', 'text', 'Sit down to the full asado with Gran Reserva Malbec.')))
where slug = 'asado-masterclass';

update public.catalog_items set
  title = 'Gran Reserva Malbec collection',
  description = 'Three Gran Reserva Malbecs from the Uco Valley and artisan alfajores, in a hand-stitched leather case.',
  includes = array['3 Gran Reserva Malbecs', 'Hand-stitched leather case', 'Artisan alfajores', 'Tasting notes card'],
  price_cents = 13000, tier = 'reserve',
  details = details || jsonb_build_object('made', 'Uco Valley wines, leather case handmade in Argentina')
where slug = 'malbec-and-alfajores-box';

update public.catalog_items set
  title = 'Sterling silver mate set, hand-engraved',
  description = 'A calabaza with a sterling silver rim engraved by hand by an Argentine silversmith, a silver bombilla and a leather case.',
  includes = array['Hand-engraved sterling silver rim', 'Silver bombilla', 'Leather case'],
  price_cents = 16000, tier = 'reserve',
  details = details || jsonb_build_object('made', 'Engraved by hand by an Argentine silversmith')
where slug = 'silver-and-leather-mate-set';

update public.catalog_items set
  title = 'Signed ceramic dinner set for six',
  description = 'Plates and bowls for six, thrown by hand and signed by a Brooklyn ceramicist. No two pieces are the same.',
  includes = array['6 dinner plates', '6 bowls', 'Each piece signed', 'Linen-wrapped gift box'],
  price_cents = 34000, tier = 'reserve',
  details = details || jsonb_build_object('made', 'Thrown by hand and signed in a Brooklyn studio')
where slug = 'hand-thrown-ceramic-dinner-set';
