import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

// Shared by the account layout and its pages; cache() runs it once per request.
export const getAccount = cache(async () => {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { supabase, user: null, ownsVenue: false };
  const { count } = await supabase.from("venues").select("id", { count: "exact", head: true }).eq("owner_id", user.id);
  return { supabase, user, ownsVenue: !!count };
});
