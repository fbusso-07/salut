-- The sign-up trigger function should only run from the trigger, never be called from the API.
-- (gift_progress stays callable on purpose: the public gift page shows the total raised.)
revoke execute on function public.handle_new_user() from public, anon, authenticated;
