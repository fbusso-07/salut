-- How many friends the organizer expects to chip in: used to suggest an amount per person.
alter table public.group_gifts add column expected_people integer not null default 10 check (expected_people between 2 and 100);
