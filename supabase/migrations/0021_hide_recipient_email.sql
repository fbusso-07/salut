-- Gift pages are public by link, but the recipient's email must stay private:
-- visitors and signed-in users can read every column except recipient_email (only the server reads it).
revoke select on public.group_gifts from anon, authenticated;
grant select (id, slug, organizer_id, recipient_name, occasion, mode, deadline, goal_cents, status, recipient_photo_url, winning_item_id, created_at, expected_people, guests, reveal_on, contact_flags) on public.group_gifts to anon, authenticated;
