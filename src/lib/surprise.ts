import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Tier } from "@/lib/catalog";

export type SurpriseItem = { id: string; slug: string; title: string; description: string; includes: string[]; tier: Tier; kind: string; price_cents: number; photo_url: string | null; guests: number; price_per_person_cents: number | null; min_guests: number; max_guests: number | null; venue_id: string; venues: { name: string; city: string; address: string | null; phone: string | null } | null };

export type Surprise = {
  voucher: { id: string; code: string; status: string; booking_at: string | null; extra_credit_cents: number; reveal_token: string; guests: number | null; booking_ref: string | null; surprise_opened_at: string | null; claim_hash: string | null; claim_code_hash: string | null; claim_code_expires_at: string | null; claim_attempts: number };
  gift: { id: string; recipient_name: string; occasion: string | null; mode: string; recipient_photo_url: string | null };
  item: SurpriseItem;
  friends: { name: string; note: string | null }[];
};

const ITEM = "id, slug, title, description, includes, tier, kind, price_cents, photo_url, guests, price_per_person_cents, min_guests, max_guests, venue_id, venues(name, city, address, phone)";

// The surprise page has no login: the long secret token in the link is the key.
// The server reads with the admin client and only returns what the recipient may see (never amounts).
export async function getSurprise(token: string): Promise<Surprise | null> {
  if (!/^[a-f0-9]{24}$/.test(token)) return null;
  const db = createAdminClient();
  const { data: v } = await db.from("vouchers").select("id, code, status, booking_at, extra_credit_cents, reveal_token, guests, booking_ref, surprise_opened_at, claim_hash, claim_code_hash, claim_code_expires_at, claim_attempts, gift_id, item_id").eq("reveal_token", token).maybeSingle();
  if (!v) return null;
  const [{ data: gift }, { data: item }, { data: paid }] = await Promise.all([
    db.from("group_gifts").select("id, recipient_name, occasion, mode, recipient_photo_url").eq("id", v.gift_id).single(),
    db.from("catalog_items").select(ITEM).eq("id", v.item_id).single(),
    db.from("contributions").select("contributor_name, note").eq("gift_id", v.gift_id).eq("status", "paid").order("created_at"),
  ]);
  if (!gift || !item) return null;
  return {
    voucher: v,
    gift,
    item: item as unknown as SurpriseItem,
    friends: (paid ?? []).map((c) => ({ name: c.contributor_name, note: c.note })),
  };
}

export async function getSameVenueOptions(item: SurpriseItem) {
  const db = createAdminClient();
  const { data } = await db.from("catalog_items").select(ITEM).eq("venue_id", item.venue_id).eq("active", true).neq("id", item.id).order("price_cents");
  return (data ?? []) as unknown as SurpriseItem[];
}

// How many people the gift is for now, and what it is worth (item at that size + credit).
export function giftPeople(s: Surprise) {
  return s.voucher.guests ?? s.item.guests;
}

// The recipient's email lives only on the server (never sent to the browser in full)
export async function recipientEmail(giftId: string) {
  const { data } = await createAdminClient().from("group_gifts").select("recipient_email").eq("id", giftId).single();
  return (data?.recipient_email as string | null) ?? null;
}
