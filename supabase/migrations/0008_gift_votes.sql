-- Public vote count per option (how many friends voted each), without revealing who voted or paid what.
create or replace function public.gift_votes(p_gift_id uuid)
returns table (option_id uuid, votes bigint)
language sql stable security definer set search_path = '' as $$
  select c.voted_option_id, count(*)::bigint
  from public.contributions c
  where c.gift_id = p_gift_id and c.status = 'paid' and c.voted_option_id is not null
  group by c.voted_option_id;
$$;
