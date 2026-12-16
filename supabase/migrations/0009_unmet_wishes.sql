-- What people ask the AI concierge for that Salut doesn't offer yet (demand data to recruit new venues).
-- Written only by the server; readable by venue owners.
create table public.unmet_wishes (
  id uuid primary key default gen_random_uuid(),
  wish text not null,
  country text not null check (country in ('US', 'AR')),
  created_at timestamptz not null default now()
);
alter table public.unmet_wishes enable row level security;
create policy "venue owners read unmet wishes" on public.unmet_wishes for select to authenticated
  using (exists (select 1 from public.venues v where v.owner_id = auth.uid()));
