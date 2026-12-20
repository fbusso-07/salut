-- A permanent TEST group gift used by the E2E robot (e2e/site.spec.ts, E2E_OPEN_GIFT).
-- The robot fills the pay form for US$5 and stops at Stripe's page (never pays).
-- Goal US$1,000 and deadline 2099 so it stays open and the guarantee cron never touches it.
insert into public.group_gifts (slug, organizer_id, recipient_name, occasion, deadline, goal_cents, expected_people, status)
select 'robot-test', p.id, 'Salut Robot (test)', 'just because', '2099-12-31', 100000, 100, 'collecting'
from public.profiles p where p.id = 'f407f0c5-fc83-4d80-9ec8-0c3975cc7c5c'
on conflict (slug) do nothing;

insert into public.gift_options (gift_id, item_id, position)
select g.id, i.id, 1 from public.group_gifts g, public.catalog_items i
where g.slug = 'robot-test' and i.slug = (select slug from public.catalog_items where kind = 'experience' and active and country = 'US' order by price_cents limit 1)
and not exists (select 1 from public.gift_options o where o.gift_id = g.id);
