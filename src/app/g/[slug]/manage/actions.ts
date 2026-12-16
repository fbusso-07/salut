"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { deliverDueSurprises } from "@/lib/surpriseDelivery";

export type DeliveryState = { error?: string; ok?: string };

// The organizer sets (or changes) the recipient's email and the day. If the day has come, it goes out now.
export async function saveDelivery(_prev: DeliveryState, form: FormData): Promise<DeliveryState> {
  const giftId = String(form.get("gift_id"));
  const email = String(form.get("recipient_email") ?? "").trim().toLowerCase();
  const revealOn = String(form.get("reveal_on") ?? "") || null;
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { error: "That email doesn't look right." };
  if (email !== String(form.get("recipient_email_confirm") ?? "").trim().toLowerCase()) return { error: "The two emails don't match." };

  // Runs as the organizer: security rules only let the organizer edit their own gift
  const supabase = await createClient();
  const { data: g, count } = await supabase.from("group_gifts").update({ recipient_email: email, reveal_on: revealOn, contact_flags: 0 }, { count: "exact" }).eq("id", giftId).select("slug").single();
  if (!count || !g) return { error: "Only the organizer can do this." };

  const sent = await deliverDueSurprises(createAdminClient(), giftId);
  revalidatePath(`/g/${g.slug}/manage`);
  const { data: v } = await createAdminClient().from("vouchers").select("id").eq("gift_id", giftId).maybeSingle();
  if (!v) return { ok: "Saved. Salut will send it when the gift is complete." };
  return { ok: sent ? "Sent! Check the inbox (and spam)." : revealOn ? "Scheduled. Salut will send it that morning." : "Saved, but the email couldn't be sent yet." };
}

// Something went wrong (wrong email, link forwarded...): a new secret link replaces the old one,
// the claim is cleared, and Salut sends it again to the (corrected) email.
export async function sendNewLink(form: FormData) {
  const giftId = String(form.get("gift_id"));
  const supabase = await createClient();
  const { data: g } = await supabase.from("group_gifts").select("slug, organizer_id").eq("id", giftId).single();
  const { data: { user } } = await supabase.auth.getUser();
  if (!g || !user || g.organizer_id !== user.id) return;
  const db = createAdminClient();
  await db
    .from("vouchers")
    .update({ reveal_token: randomBytes(12).toString("hex"), claim_hash: null, claimed_at: null, claim_code_hash: null, claim_code_expires_at: null, claim_attempts: 0, surprise_sent_at: null, surprise_opened_at: null, organizer_nudged_at: null })
    .eq("gift_id", giftId);
  await db.from("group_gifts").update({ reveal_on: null, contact_flags: 0 }).eq("id", giftId); // send it now
  await deliverDueSurprises(db, giftId);
  revalidatePath(`/g/${g.slug}/manage`);
}
