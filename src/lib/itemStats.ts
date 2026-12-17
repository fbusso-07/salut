import { createClient } from "@supabase/supabase-js";
import { cacheLife, cacheTag } from "next/cache";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "@/lib/config";

export type ItemStat = { gifts: number; rating: number | null; reviews: number; mostGifted: boolean };

// Real numbers per gift from the database (function item_stats in migration 0027): how many group gifts chose it,
// average stars and number of verified reviews. "Most gifted" = top 3 that at least 2 groups chose. Never invented.
export async function getItemStats(): Promise<Record<string, ItemStat>> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, { auth: { persistSession: false } });
  const { data } = await supabase.rpc("item_stats");
  const rows = (data ?? []) as { item_id: string; gifts_count: number; avg_rating: number | null; reviews_count: number }[];
  const top = new Set(rows.filter((r) => Number(r.gifts_count) >= 2).sort((a, b) => Number(b.gifts_count) - Number(a.gifts_count)).slice(0, 3).map((r) => r.item_id));
  return Object.fromEntries(
    rows.map((r) => [r.item_id, { gifts: Number(r.gifts_count), rating: r.avg_rating == null ? null : Number(r.avg_rating), reviews: Number(r.reviews_count), mostGifted: top.has(r.item_id) }]),
  );
}
