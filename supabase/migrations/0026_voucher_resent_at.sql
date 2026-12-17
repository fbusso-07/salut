-- /redeem "Got a Salut gift?": resend the surprise link to the recipient's own email, at most once an hour
alter table public.vouchers add column if not exists link_resent_at timestamptz;
