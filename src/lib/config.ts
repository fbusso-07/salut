// Public Supabase settings. These two values are PUBLIC by design (they are also sent to every
// browser). Security comes from the Row Level Security rules in supabase/migrations, not from hiding them.
// They can be overridden with environment variables in Vercel.
export const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://gdskslttxcxjptcrkadw.supabase.co";
export const SUPABASE_PUBLISHABLE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "sb_publishable_lQYqpFM3S-PFrnUdZMfNHQ_l6Vd52_N";
