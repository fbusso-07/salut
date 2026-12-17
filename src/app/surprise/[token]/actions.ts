"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { getStripe } from "@/lib/stripe";
import { getSameVenueOptions, getSurprise, giftPeople, recipientEmail } from "@/lib/surprise";
import { claimState, hashCode, newClaimCode, newClaimSecret } from "@/lib/claim";
import { emailLayout, sendEmail } from "@/lib/email";
import { newBookingRef, wallTimeToIso } from "@/lib/booking";
import { clampGuests, peopleLabel, priceForGuests } from "@/lib/catalog";

export type ActionState = { error?: string; ok?: string };

// The recipient picks the date. The venue sees it in its panel.
export async function bookDate(_prev: ActionState, form: FormData): Promise<ActionState> {
  const token = String(form.get("token") ?? "");
  const when = String(form.get("when") ?? "");
  const s = await getSurprise(token);
  if (!s) return { error: "This gift link is not valid." };
  if (s.voucher.status === "redeemed") return { error: "This gift was already enjoyed." };
  if ((await claimState(token, s.voucher.claim_hash)) !== "mine") return { error: "Only the person who received this gift can book it." };
  const date = wallTimeToIso(when);
  if (!date || date.getTime() < Date.now() - 12 * 3600 * 1000) return { error: "Pick a future date and time." };

  // A confirmation number the venue and the recipient both see (kept if they only change the date).
  const ref = s.voucher.booking_ref ?? newBookingRef();
  await createAdminClient().from("vouchers").update({ booking_at: date.toISOString(), booking_ref: ref, status: "booked" }).eq("id", s.voucher.id);
  revalidatePath(`/surprise/${token}`);
  return { ok: `Booked! Confirmation number ${ref}. You can download your ticket now.` };
}

// Change the gift at the same venue: another number of people and/or another experience.
// Cheaper -> the difference stays as credit. Pricier -> pay the difference with Stripe.
export async function changeGift(_prev: ActionState, form: FormData): Promise<ActionState> {
  const token = String(form.get("token") ?? "");
  const itemId = String(form.get("item") ?? "");
  const s = await getSurprise(token);
  if (!s) return { error: "This gift link is not valid." };
  if (s.voucher.status === "redeemed") return { error: "This gift was already enjoyed." };
  if ((await claimState(token, s.voucher.claim_hash)) !== "mine") return { error: "Only the person who received this gift can change it." };

  const target = itemId === s.item.id ? s.item : (await getSameVenueOptions(s.item)).find((o) => o.id === itemId);
  if (!target) return { error: "That option isn't available at this venue." };
  const people = clampGuests(target, Number(form.get("guests") ?? target.guests));
  const current = giftPeople(s);
  if (target.id === s.item.id && people === current) return { error: "That's what you already have." };

  // The server recalculates every price: the browser never decides what something costs.
  const value = priceForGuests(s.item, current) + s.voucher.extra_credit_cents; // what the gift is worth today
  const newPrice = priceForGuests(target, people);
  const db = createAdminClient();

  if (newPrice <= value) {
    await db.from("vouchers").update({ item_id: target.id, guests: people, extra_credit_cents: value - newPrice, status: s.voucher.booking_at ? "booked" : "changed" }) // keeps the date already booked
      .eq("id", s.voucher.id);
    redirect(`/surprise/${token}?changed=1`);
  }

  const diff = newPrice - value;
  const h = await headers();
  const origin = `${h.get("x-forwarded-proto") ?? "https"}://${h.get("host")}`;
  const session = await getStripe().checkout.sessions.create({
    mode: "payment",
    line_items: [{ quantity: 1, price_data: { currency: "usd", unit_amount: diff, product_data: { name: `${target.title} for ${peopleLabel(people)}`, description: "Difference paid to upgrade your Salut gift" } } }],
    metadata: { type: "upgrade", voucher_id: s.voucher.id, item_id: target.id, guests: String(people) },
    success_url: `${origin}/surprise/${token}?changed=1`,
    cancel_url: `${origin}/surprise/${token}/change`,
  });
  redirect(session.url!);
}

// "This is me": Salut emails a 6-digit code to the recipient's own email.
// Whoever has the link but not that inbox can't claim the gift.
export async function sendClaimCode(token: string): Promise<ActionState> {
  const s = await getSurprise(token);
  if (!s) return { error: "This gift link is not valid." };
  const email = await recipientEmail(s.gift.id);
  if (!email) return { error: "The organizer hasn't added your email yet. Ask them to add it in their Salut panel." };
  // At most one code per minute
  if (s.voucher.claim_code_expires_at && new Date(s.voucher.claim_code_expires_at).getTime() - 9 * 60 * 1000 > Date.now()) return { ok: "sent" };
  const code = newClaimCode();
  await createAdminClient()
    .from("vouchers")
    .update({ claim_code_hash: hashCode(s.voucher.id, code), claim_code_expires_at: new Date(Date.now() + 10 * 60 * 1000).toISOString(), claim_attempts: 0 })
    .eq("id", s.voucher.id);
  const r = await sendEmail(email, `Your Salut code: ${code}`, emailLayout(`Your code is ${code}`, [`Type it on your surprise page to claim your gift from ${s.friends.map((f) => f.name).slice(0, 3).join(", ") || "your friends"}.`, "It expires in 10 minutes. If you didn't ask for it, you can ignore this email."]));
  if (!r.ok) return { error: "We couldn't send the code right now. Please try again in a minute." };
  return { ok: "sent" };
}

export async function verifyClaimCode(_prev: ActionState, form: FormData): Promise<ActionState> {
  const token = String(form.get("token") ?? "");
  const code = String(form.get("code") ?? "").replace(/\D/g, "");
  const s = await getSurprise(token);
  if (!s) return { error: "This gift link is not valid." };
  const v = s.voucher;
  const db = createAdminClient();
  if (!v.claim_code_hash || !v.claim_code_expires_at || new Date(v.claim_code_expires_at) < new Date()) return { error: "The code expired. Ask for a new one." };
  if (v.claim_attempts >= 5) return { error: "Too many tries. Ask for a new code." };
  if (hashCode(v.id, code) !== v.claim_code_hash) {
    await db.from("vouchers").update({ claim_attempts: v.claim_attempts + 1 }).eq("id", v.id);
    return { error: `That code isn't right. ${4 - v.claim_attempts} tries left.` };
  }
  // Right code: this phone becomes the gift's owner (moves it if it was claimed on another phone)
  const hash = await newClaimSecret(token);
  await db.from("vouchers").update({ claim_hash: hash, claimed_at: new Date().toISOString(), claim_code_hash: null, claim_code_expires_at: null, claim_attempts: 0 }).eq("id", v.id);
  redirect(`/surprise/${token}`);
}

// Verified review: only the recipient on the phone that claimed the gift, and only after the experience happened.
// One per gift (a second submit updates it). Shown on the gift's page with their first name.
export async function leaveReview(_prev: ActionState, form: FormData): Promise<ActionState> {
  const token = String(form.get("token") ?? "");
  const rating = Math.round(Number(form.get("rating")));
  const body = String(form.get("body") ?? "").trim().replace(/\s+/g, " ").slice(0, 400) || null;
  const s = await getSurprise(token);
  if (!s) return { error: "This gift link is not valid." };
  if ((await claimState(token, s.voucher.claim_hash)) !== "mine") return { error: "Only the person who received this gift can review it." };
  const { experienceHappened } = await import("@/lib/social");
  if (!experienceHappened(s.voucher, Date.now())) return { error: "You can leave a review after you've enjoyed your gift." };
  if (!(rating >= 1 && rating <= 5)) return { error: "Choose from 1 to 5 stars." };
  const first = s.gift.recipient_name.trim().split(/\s+/)[0].slice(0, 40);
  const { error } = await createAdminClient()
    .from("reviews")
    .upsert({ voucher_id: s.voucher.id, item_id: s.item.id, rating, body, author_first: first }, { onConflict: "voucher_id" });
  if (error) return { error: "We couldn't save your review. Please try again." };
  const { updateTag } = await import("next/cache");
  updateTag("catalog");
  revalidatePath(`/gifts/${s.item.slug}`);
  return { ok: "Thank you! Your review helps the next group choose." };
}
