"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { deliverDueSurprises } from "@/lib/surpriseDelivery";
import { emailLayout, sendEmail } from "@/lib/email";
import { siteUrl } from "@/lib/gifts";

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
  await createAdminClient().from("group_gifts").update({ pending_email: null, pending_claim_hash: null, pending_at: null }).eq("id", giftId); // the organizer's email wins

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
  await db.from("group_gifts").update({ reveal_on: null, contact_flags: 0, pending_email: null, pending_claim_hash: null, pending_at: null }).eq("id", giftId); // send it now
  await deliverDueSurprises(db, giftId);
  revalidatePath(`/g/${g.slug}/manage`);
}

// Only the organizer of this gift may answer "Is this Sofía?"
async function ownGift(giftId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: g } = await supabase.from("group_gifts").select("id, slug, organizer_id, recipient_name").eq("id", giftId).single();
  return g && user && g.organizer_id === user.id ? g : null;
}

// "Yes, it's them": the email they confirmed becomes the gift's email and their phone owns the gift.
export async function confirmRecipient(form: FormData) {
  const g = await ownGift(String(form.get("gift_id")));
  if (!g) return;
  const db = createAdminClient();
  const { data: p } = await db.from("group_gifts").select("pending_email, pending_claim_hash, pending_at").eq("id", g.id).single();
  if (!p?.pending_at || !p.pending_email || !p.pending_claim_hash) return;
  await db.from("group_gifts").update({ recipient_email: p.pending_email, pending_email: null, pending_claim_hash: null, pending_at: null, contact_flags: 0 }).eq("id", g.id);
  const { data: v } = await db
    .from("vouchers")
    .update({ claim_hash: p.pending_claim_hash, claimed_at: new Date().toISOString(), surprise_sent_at: new Date().toISOString() })
    .eq("gift_id", g.id)
    .select("reveal_token")
    .single();
  if (v)
    await sendEmail(
      p.pending_email,
      `${g.recipient_name}, your gift is unlocked 🥂`,
      emailLayout("Your gift is unlocked", ["The organizer confirmed it's you. Open your surprise to choose your date and get your ticket."], { label: "Open my surprise", url: `${siteUrl()}/surprise/${v.reveal_token}` }),
    );
  revalidatePath(`/g/${g.slug}/manage`);
}

// "No, that's not them": the request is dropped and the link changes, so whoever had it can't try again.
export async function rejectRecipient(form: FormData) {
  const g = await ownGift(String(form.get("gift_id")));
  if (!g) return;
  const db = createAdminClient();
  await db.from("group_gifts").update({ pending_email: null, pending_claim_hash: null, pending_at: null }).eq("id", g.id);
  await db
    .from("vouchers")
    .update({ reveal_token: randomBytes(12).toString("hex"), claim_hash: null, claimed_at: null, claim_code_hash: null, claim_code_expires_at: null, claim_attempts: 0, surprise_opened_at: null })
    .eq("gift_id", g.id);
  revalidatePath(`/g/${g.slug}/manage`);
}
