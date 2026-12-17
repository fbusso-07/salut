-- "I don't know their email, I'll give them the link myself":
-- the recipient types their own email on the surprise page, confirms a code sent there,
-- and the organizer confirms "Is this Sofía? s•••a@gmail.com" before the gift unlocks.
-- These columns are NOT granted to anon/authenticated (see 0021), so only the server reads them.
alter table public.group_gifts
  add column if not exists pending_email text,
  add column if not exists pending_claim_hash text,
  add column if not exists pending_at timestamptz;
