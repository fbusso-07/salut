import { createClient } from "@/lib/supabase/server";
import type { Tier } from "@/lib/catalog";

export type GiftOption = {
  id: string;
  position: number;
  catalog_items: { id: string; slug: string; title: string; description: string; city: string; tier: Tier; price_cents: number; photo_url: string | null; kind: string };
};

export type Gift = {
  id: string;
  slug: string;
  organizer_id: string;
  recipient_name: string;
  occasion: string | null;
  mode: "for_recipient" | "all_together";
  deadline: string;
  goal_cents: number;
  expected_people: number;
  status: "collecting" | "funded" | "redeemed" | "cancelled";
  created_at: string;
  gift_options: GiftOption[];
};

const GIFT_SELECT =
  "id, slug, organizer_id, recipient_name, occasion, mode, deadline, goal_cents, expected_people, status, created_at, gift_options(id, position, catalog_items(id, slug, title, description, city, tier, price_cents, photo_url, kind))";

// Loads a gift by its link code, with its options and the public progress (total + how many paid)
export async function getGiftBySlug(slug: string) {
  const supabase = await createClient();
  const { data: gift } = await supabase.from("group_gifts").select(GIFT_SELECT).eq("slug", slug).maybeSingle<Gift>();
  if (!gift) return null;
  gift.gift_options.sort((a, b) => a.position - b.position);
  const { data: prog } = await supabase.rpc("gift_progress", { p_gift_id: gift.id });
  const row = (prog as { raised_cents: number; paid_count: number }[] | null)?.[0];
  return { gift, raised: Number(row?.raised_cents ?? 0), paidCount: Number(row?.paid_count ?? 0) };
}

export function formatDeadline(date: string) {
  return new Date(`${date}T12:00:00`).toLocaleDateString("en-US", { month: "long", day: "numeric" });
}
