-- Info for the downloadable ticket: where the venue is and how to reach it, plus a booking confirmation number.
alter table public.venues add column if not exists address text, add column if not exists phone text;
alter table public.vouchers add column if not exists booking_ref text unique;

-- Sample venues are invented, so their addresses and phones are sample data too.
update public.venues v set address = x.address, phone = x.phone
from (values
  ('Hudson Thermal Spa', '212 West 17th Street, New York, NY 10011', '+1 (212) 555-0141'),
  ('Maison Laurent Chef''s Table', '48 Grand Street, New York, NY 10013', '+1 (212) 555-0187'),
  ('Atelier Privé Chefs', 'Comes to your home in New York City', '+1 (646) 555-0123'),
  ('Catskill Sky Balloons', '1200 Route 9G, Hudson, NY 12534', '+1 (518) 555-0164'),
  ('Maison Salut Selection', 'Delivered to your door', '+1 (646) 555-0100'),
  ('Spa Alvear Gardens', 'Av. Alvear 1800, Recoleta, Buenos Aires', '+54 11 5555-0142'),
  ('Club de Vinos Palermo', 'Gorriti 4800, Palermo, Buenos Aires', '+54 11 5555-0177'),
  ('Estancia El Ombú Dorado', 'Ruta 6 km 32, Cañuelas, Buenos Aires province', '+54 11 5555-0190'),
  ('Finca Cumbre Andina', 'Ruta 89 km 12, Tupungato, Mendoza', '+54 261 555-0133'),
  ('Maison Salut Selección', 'Delivered to your door', '+54 11 5555-0100')
) as x(name, address, phone)
where v.name = x.name;
