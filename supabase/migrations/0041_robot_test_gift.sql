-- A permanent TEST group gift used only by the "Purchase robot" workflow (manual run).
-- The robot chips in US$5 with Stripe's test card, so the real payment path is checked end to end.
-- Goal US$1,000 (about 200 robot runs) so it doesn't fill; deadline far away so the guarantee cron never refunds it.
insert into public.group_gifts (slug, organizer_id, recipient_name, occasion, deadline, goal_cents, expected_people, status)
select 'robot-test', p.id, 'Salut Robot (test)', 'just because', '2099-12-31', 100000, 100, 'collecting'
from public.profiles p where p.id = 'f407f0c5-fc83-4d80-9ec8-0c3975cc7c5c'
on conflict (slug) do nothing;

insert into public.gift_options (gift_id, item_id, position)
select g.id, i.id, 1 from public.group_gifts g, public.catalog_items i
where g.slug = 'robot-test' and i.slug = (select slug from public.catalog_items where kind = 'experience' and active and country = 'US' order by price_cents limit 1)
and not exists (select 1 from public.gift_options o where o.gift_id = g.id);
