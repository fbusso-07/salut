-- Performance fixes suggested by the Supabase advisor.
-- 1) Indexes for foreign keys (faster joins as the data grows)
create index if not exists catalog_items_venue_id_idx on public.catalog_items (venue_id);
create index if not exists contributions_voted_option_id_idx on public.contributions (voted_option_id);
create index if not exists gift_options_item_id_idx on public.gift_options (item_id);
create index if not exists group_gifts_organizer_id_idx on public.group_gifts (organizer_id);
create index if not exists group_gifts_winning_item_id_idx on public.group_gifts (winning_item_id);
create index if not exists venues_owner_id_idx on public.venues (owner_id);
create index if not exists vouchers_item_id_idx on public.vouchers (item_id);
create index if not exists vouchers_original_item_id_idx on public.vouchers (original_item_id);

-- 2) In security rules, compute auth.uid() once per query instead of once per row.
--    Same rules, same result: only the speed changes.
do $$
declare p record; q text; c text;
begin
  for p in select schemaname, tablename, policyname, qual, with_check from pg_policies
           where schemaname = 'public' and (qual like '%auth.uid()%' or with_check like '%auth.uid()%') loop
    q := replace(p.qual, 'auth.uid()', '(select auth.uid())');
    c := replace(p.with_check, 'auth.uid()', '(select auth.uid())');
    execute format('alter policy %I on %I.%I', p.policyname, p.schemaname, p.tablename)
      || coalesce(' using (' || q || ')', '')
      || coalesce(' with check (' || c || ')', '');
  end loop;
end $$;
