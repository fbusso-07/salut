import type { MetadataRoute } from "next";
import { cacheLife } from "next/cache";
import { createClient as createSupabase } from "@supabase/supabase-js";
import { CITIES, OCCASIONS } from "@/lib/catalog";
import { siteUrl } from "@/lib/gifts";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "@/lib/config";

// Tells Google every public page (sitemap.xml), including each gift, so they can be found in search.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheLife("hours");
  const base = siteUrl();
  const fixed = ["", "/gifts", "/occasions", "/teams", "/how-it-works", "/standard", "/venues", "/quiz", "/redeem", "/contact", "/moments", "/privacy", "/terms"];
  const db = createSupabase(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
  const { data } = await db.from("catalog_items").select("slug").eq("active", true);
  return [
    ...fixed.map((p) => ({ url: `${base}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.7 })),
    ...OCCASIONS.map((o) => ({ url: `${base}/occasions/${o.id}`, changeFrequency: "weekly" as const, priority: 0.7 })),
    ...CITIES.map((c) => ({ url: `${base}/cities/${c.id}`, changeFrequency: "weekly" as const, priority: 0.7 })),
    ...(data ?? []).map((i) => ({ url: `${base}/gifts/${i.slug}`, changeFrequency: "weekly" as const, priority: 0.8 })),
  ];
}
