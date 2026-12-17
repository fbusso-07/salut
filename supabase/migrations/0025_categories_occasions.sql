-- Browse like the top experience sites: by type (category) and by occasion.
-- category: one type per item. occasions: the moments people give it for, as a group.
alter table public.catalog_items
  add column if not exists category text check (category in ('spa', 'dining', 'wine', 'sky', 'outdoors', 'keep')),
  add column if not exists occasions text[] not null default '{birthday}';

update public.catalog_items set category = case
  when kind = 'product' then 'keep'
  when title ~* '(spa|massage)' then 'spa'
  when title ~* 'balloon' then 'sky'
  when title ~* '(wine|malbec|winery)' then 'wine'
  when title ~* '(polo|horse)' then 'outdoors'
  else 'dining'
end
where category is null;

update public.catalog_items set occasions = case category
  when 'spa' then array['birthday', 'anniversary', 'baby', 'thanks', 'farewell']
  when 'dining' then array['birthday', 'anniversary', 'wedding', 'farewell', 'thanks']
  when 'wine' then array['birthday', 'wedding', 'farewell', 'thanks', 'team']
  when 'sky' then array['birthday', 'anniversary', 'wedding']
  when 'outdoors' then array['birthday', 'wedding', 'farewell', 'team']
  else array['birthday', 'wedding', 'anniversary', 'farewell', 'thanks', 'team']
end;

create index if not exists catalog_items_occasions_idx on public.catalog_items using gin (occasions);
