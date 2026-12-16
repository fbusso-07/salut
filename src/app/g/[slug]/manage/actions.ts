"use server";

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

  // Runs as the organizer: security rules only let the organizer edit their own gift
  const supabase = await createClient();
  const { data: g, count } = await supabase.from("group_gifts").update({ recipient_email: email, reveal_on: revealOn }, { count: "exact" }).eq("id", giftId).select("slug").single();
  if (!count || !g) return { error: "Only the organizer can do this." };

  const sent = await deliverDueSurprises(createAdminClient(), giftId);
  revalidatePath(`/g/${g.slug}/manage`);
  return { ok: sent ? "Sent! Check the inbox (and spam)." : revealOn ? "Scheduled. Salut will send it that morning." : "Saved, but the email couldn't be sent. Try WhatsApp." };
}
