-- Salut delivers the surprise by itself: recipient's email + the day to send it.
alter table public.group_gifts add column if not exists recipient_email text, add column if not exists reveal_on date;
-- Tracking: when it was sent, when the recipient opened it, when we reminded the organizer.
alter table public.vouchers add column if not exists surprise_sent_at timestamptz, add column if not exists surprise_opened_at timestamptz, add column if not exists organizer_nudged_at timestamptz;
