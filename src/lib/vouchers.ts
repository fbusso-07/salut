import "server-only";
import type { createAdminClient } from "@/lib/supabase/admin";

type Admin = ReturnType<typeof createAdminClient>;

// Voucher code like SALUT-7K2P (no look-alike characters)
export function newVoucherCode() {
  const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(4));
  return `SALUT-${Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("")}`;
}

// Called when a gift reaches its goal: issues the voucher for the winning option.
// Anything raised above the gift's price becomes credit at the same venue.
export async function issueVoucher(db: Admin, giftId: string) {
  const { data: existing } = await db.from("vouchers").select("id").eq("gift_id", giftId).maybeSingle();
  if (existing) return; // already issued (webhooks can arrive twice)

  const { data: gift } = await db.from("group_gifts").select("winning_item_id").eq("id", giftId).single();
  if (!gift?.winning_item_id) return;
  const { data: item } = await db.from("catalog_items").select("price_cents").eq("id", gift.winning_item_id).single();
  const { data: paid } = await db.from("contributions").select("amount_cents").eq("gift_id", giftId).eq("status", "paid");
  const raised = (paid ?? []).reduce((s, c) => s + c.amount_cents, 0);
  const extra = Math.max(0, raised - (item?.price_cents ?? raised));

  for (let attempt = 0; attempt < 5; attempt++) {
    const { error } = await db.from("vouchers").insert({
      gift_id: giftId,
      item_id: gift.winning_item_id,
      original_item_id: gift.winning_item_id,
      code: newVoucherCode(),
      extra_credit_cents: extra,
    });
    if (!error) return;
    if (!String(error.message).includes("duplicate")) throw error;
  }
}
