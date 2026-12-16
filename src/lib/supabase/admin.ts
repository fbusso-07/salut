import "server-only";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL } from "@/lib/config";

// Server-only Supabase client with the SECRET key. It skips Row Level Security, so it is used
// only in trusted server code: creating a pending payment and the Stripe webhook that confirms it.
export function createAdminClient() {
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!key) throw new Error("SUPABASE_SECRET_KEY is not set");
  return createClient(SUPABASE_URL, key, { auth: { persistSession: false } });
}
