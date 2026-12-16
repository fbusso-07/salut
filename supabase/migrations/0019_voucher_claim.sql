-- "Claim on first open": the first phone that opens the surprise and taps "This is me" keeps it.
-- We store only a hash of the secret saved on that phone (in a cookie), never the secret itself.
alter table public.vouchers add column if not exists claim_hash text, add column if not exists claimed_at timestamptz;
