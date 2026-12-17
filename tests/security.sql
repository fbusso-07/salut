-- Security tests for Supabase Row Level Security (RLS).
-- Run in the Supabase SQL editor. Everything happens inside a transaction that is rolled back,
-- so nothing changes. Each check raises an error if a rule is broken; at the end it prints "ALL SECURITY TESTS PASSED".
begin;

-- 1) A visitor without an account (anon) cannot read anyone's payments
set local role anon;
select set_config('request.jwt.claims', '{"role":"anon"}', true);
do $$ begin
  if (select count(*) from public.contributions) > 0 then raise exception 'FAIL 1: anon can read contributions'; end if;
  if (select count(*) from public.vouchers) > 0 then raise exception 'FAIL 2: anon can read vouchers (and their secret links)'; end if;
  if (select count(*) from public.unmet_wishes) > 0 then raise exception 'FAIL 3: anon can read the AI demand data'; end if;
end $$;

-- 13) A visitor cannot read the recipient's email (gift pages are public, the email is not)
do $$ begin
  begin
    perform recipient_email from public.group_gifts limit 1;
    raise exception 'FAIL 13: anon can read recipient emails';
  exception when insufficient_privilege then null;
  end;
end $$;

-- 4) A visitor cannot create a payment directly (only the server can, after checking the amount)
do $$ begin
  begin
    insert into public.contributions (gift_id, contributor_name, amount_cents, status)
    select id, 'Hacker', 1, 'paid' from public.group_gifts limit 1;
    raise exception 'FAIL 4: anon inserted a contribution';
  exception when insufficient_privilege or check_violation then null; -- blocked, as expected
  end;
end $$;

-- 5) A visitor cannot change prices
do $$ declare n int; begin
  update public.catalog_items set price_cents = 100;
  get diagnostics n = row_count;
  if n > 0 then raise exception 'FAIL 5: anon changed prices'; end if;
exception when insufficient_privilege then null;
end $$;
reset role;

-- A signed-in person who is NOT the organizer and owns NO venue
set local role authenticated;
select set_config('request.jwt.claims', '{"role":"authenticated","sub":"00000000-0000-0000-0000-000000000001"}', true);
do $$ declare n int; begin
  -- 6) cannot see other people's payments
  if (select count(*) from public.contributions) > 0 then raise exception 'FAIL 6: a stranger can read contributions'; end if;
  -- 7) cannot see vouchers of gifts that are not theirs
  if (select count(*) from public.vouchers) > 0 then raise exception 'FAIL 7: a stranger can read vouchers'; end if;
  -- 8) cannot edit a venue's gifts
  update public.catalog_items set price_cents = 100;
  get diagnostics n = row_count;
  if n > 0 then raise exception 'FAIL 8: a stranger changed a venue''s prices'; end if;
  -- 9) cannot mark someone's voucher as used
  update public.vouchers set status = 'redeemed';
  get diagnostics n = row_count;
  if n > 0 then raise exception 'FAIL 9: a stranger redeemed a voucher'; end if;
  -- 10) cannot edit someone else's gift
  update public.group_gifts set goal_cents = 1;
  get diagnostics n = row_count;
  if n > 0 then raise exception 'FAIL 10: a stranger changed a gift'; end if;
  -- 11) cannot publish a gift under someone else's venue
  begin
    insert into public.catalog_items (slug, venue_id, kind, tier, title, description, city, country, price_cents)
    select 'fake-item', id, 'experience', 'brut', 'Fake', 'Fake', 'X', 'US', 1000 from public.venues limit 1;
    raise exception 'FAIL 11: a stranger published under another venue';
  exception when insufficient_privilege then null;
  end;
  -- 13) cannot write a fake review (only the server writes them, after checking the recipient lived the gift)
  begin
    insert into public.reviews (voucher_id, item_id, rating, author_first)
    select v.id, v.item_id, 5, 'Fake' from public.vouchers v limit 1;
    if found then raise exception 'FAIL 13: a stranger wrote a review'; end if;
  exception when insufficient_privilege then null;
  end;
end $$;
reset role;

-- 12) Secret surprise links are long and random (24 hex characters = 96 bits)
do $$ begin
  if exists (select 1 from public.vouchers where reveal_token !~ '^[a-f0-9]{24}$') then raise exception 'FAIL 12: weak surprise link'; end if;
end $$;

select 'ALL SECURITY TESTS PASSED' as result;
rollback;
