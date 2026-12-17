-- Every catalog item gets its own photo, with no brand logos or signs.
-- Photos are free Pexels photos (Pexels license: free to use, no attribution required).
-- Replaces: Rolex watch photo, "RESERVED" sign photo, and photos shared by 2-3 items.
update catalog_items as c
set photo_url = 'https://images.pexels.com/photos/' || v.id || '/pexels-photo-' || v.id || '.jpeg'
from (values
  ('fine-swiss-watch', '380782'),
  ('private-chef-dinner-at-home', '2977514'),
  ('cooking-class-with-the-chef-for-four', '6287433'),
  ('private-balloon-flight-for-two', '8001497'),
  ('sunrise-balloon-flight', '9896355'),
  ('wine-pairing-masterclass-for-two-nyc', '8775400'),
  ('spa-day-for-two-nyc', '7031704'),
  ('spa-morning-for-one-nyc', '3855607'),
  ('ride-and-asado-for-two', '3854860'),
  ('blend-your-wine-for-two', '38711089'),
  ('winery-day-and-night-mendoza', '34574574'),
  ('wine-and-empanadas-class-for-two', '10791765'),
  ('spa-day-for-two-buenos-aires', '7598373')
) as v(slug, id)
where c.slug = v.slug;
