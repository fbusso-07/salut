-- How many people will enjoy the experience, chosen by the organizer when creating the gift.
alter table public.group_gifts add column if not exists guests integer check (guests >= 1);
