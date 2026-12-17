-- Messages from the /contact form (replaces the hello@ address, whose domain Salut doesn't own yet).
create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  topic text not null check (topic in ('gift','teams','venue','other')),
  name text not null,
  email text not null,
  message text not null
);
alter table public.contact_messages enable row level security;
-- No policies: only the server (secret key) reads or writes it.
create index contact_messages_email_created on public.contact_messages (email, created_at desc);
