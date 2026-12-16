"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { getStripe } from "@/lib/stripe";
import { getSameVenueOptions, getSurprise, giftPeople } from "@/lib/surprise";
import { clampGuests, peopleLabel, priceForGuests } from "@/lib/catalog";

export type ActionState = { error?: string; ok?: string };

// The recipient picks the date. The venue sees it in its panel.
export async function bookDate(_prev: ActionState, form: FormData): Promise<ActionState> {
  const token = String(form.get("token") ?? "");
  const when = String(form.get("when") ?? "");
  const s = await getSurprise(token);
  if (!s) return { error: "This gift link is not valid." };
  if (s.voucher.status === "redeemed") return { error: "This gift was already enjoyed." };
  const date = new Date(when);
  if (!when || Number.isNaN(date.getTime()) || date < new Date()) return { error: "Pick a future date and time." };

  await createAdminClient().from("vouchers").update({ booking_at: date.toISOString(), status: "booked" }).eq("id", s.voucher.id);
  revalidatePath(`/surprise/${token}`);
  return { ok: "Booked! The venue has your date." };
}

// Change the gift at the same venue: another number of people and/or another experience.
// Cheaper -> the difference stays as credit. Pricier -> pay the difference with Stripe.
export async function changeGift(_prev: ActionState, form: FormData): Promise<ActionState> {
  const token = String(form.get("token") ?? "");
  const itemId = String(form.get("item") ?? "");
  const s = await getSurprise(token);
  if (!s) return { error: "This gift link is not valid." };
  if (s.voucher.status === "redeemed") return { error: "This gift was already enjoyed." };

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
    await db.from("vouchers").update({ item_id: target.id, guests: people, extra_credit_cents: value - newPrice, booking_at: null, status: "changed" }).eq("id", s.voucher.id);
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
