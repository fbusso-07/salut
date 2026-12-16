-- Claiming the gift needs a 6-digit code sent to the recipient's own email.
-- contact_flags: how many friends said "that email isn't right".
alter table public.group_gifts add column if not exists contact_flags integer not null default 0;
alter table public.vouchers add column if not exists claim_code_hash text, add column if not exists claim_code_expires_at timestamptz, add column if not exists claim_attempts integer not null default 0;
