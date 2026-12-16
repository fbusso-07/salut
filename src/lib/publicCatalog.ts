import { createClient } from "@supabase/supabase-js";
import { cacheLife, cacheTag } from "next/cache";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "@/lib/config";

// Public catalog photos + prices for showcase pages (Home, For venues).
// Same data for every visitor and no login needed, so it is cached ("use cache") and built into the
// page ahead of time: the Home arrives complete instead of filling in photo by photo.
// Refreshes every few minutes ("minutes" profile). Payments never use this: they re-read the price on the server.
export async function getPublicCatalog() {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, { auth: { persistSession: false } });
  const { data } = await supabase.from("catalog_items").select("slug, photo_url, price_cents").eq("active", true);
  return (data ?? []).map((r) => ({ slug: r.slug as string, photo: r.photo_url as string | null, cents: r.price_cents as number }));
}
