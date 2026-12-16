"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { getStripe } from "@/lib/stripe";
import { getSameVenueOptions, getSurprise, giftPeople } from "@/lib/surprise";
import { claimState, newClaimSecret } from "@/lib/claim";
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
    await db.from("vouchers").update({ item_id: target.id, guests: people, extra_credit_cents: value - newPrice, status: s.voucher.booking_at ? "booked" : "changed" }) // keeps the date already booked.eq("id", s.voucher.id);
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

// "This is me": the first phone to tap it keeps the gift. If two phones tap at the same time, only one wins.
export async function claimGift(form: FormData) {
  const token = String(form.get("token") ?? "");
  const s = await getSurprise(token);
  if (!s || s.voucher.claim_hash) redirect(`/surprise/${token}`);
  const hash = await newClaimSecret(token);
  await createAdminClient().from("vouchers").update({ claim_hash: hash, claimed_at: new Date().toISOString() }).eq("id", s!.voucher.id).is("claim_hash", null);
  redirect(`/surprise/${token}`);
}
