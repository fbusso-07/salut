-- Settings page: the organizer can turn off Salut's emails to them (reminders, funded notice).
alter table public.profiles add column if not exists notify_emails boolean not null default true;
