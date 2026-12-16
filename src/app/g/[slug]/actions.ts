"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { createAdminClient } from "@/lib/supabase/admin";
import { getStripe } from "@/lib/stripe";
import { suggestedCents } from "@/lib/gifts";

export type PayState = { error?: string };

// A friend chips in: we save a "pending" contribution, open Stripe Checkout,
// and the webhook marks it "paid" once Stripe confirms the card was charged.
export async function startPayment(_prev: PayState, form: FormData): Promise<PayState> {
  const slug = String(form.get("slug") ?? "");
  const name = String(form.get("name") ?? "").trim().slice(0, 60);
  const note = String(form.get("note") ?? "").trim().slice(0, 280) || null;
  const amountCents = Math.round(Number(form.get("amount") ?? 0) * 100);
  const optionId = String(form.get("option") ?? "") || null;
  const tip = form.get("tip") === "on";

  if (!name) return { error: "Add your name so the group knows you're in." };

  const db = createAdminClient();
  const { data: gift } = await db
    .from("group_gifts")
    .select("id, slug, recipient_name, goal_cents, expected_people, status, deadline, gift_options(id)")
    .eq("slug", slug)
    .maybeSingle();
  if (!gift) return { error: "This gift doesn't exist." };
  if (gift.status !== "collecting") return { error: "This gift is already complete. Thank you!" };

  // Flexible amount: at least half the suggestion (and US$5), at most the whole gift
  const minCents = Math.max(500, Math.ceil(suggestedCents(gift.goal_cents, gift.expected_people) / 2 / 100) * 100);
  if (!Number.isFinite(amountCents) || amountCents < minCents) return { error: `The minimum is US$${minCents / 100}.` };
  if (amountCents > gift.goal_cents) return { error: "That's more than the whole gift!" };

  const options = (gift.gift_options as { id: string }[]).map((o) => o.id);
  if (options.length > 1 && (!optionId || !options.includes(optionId))) return { error: "Pick your favorite option to vote." };

  const tipCents = tip ? Math.round(amountCents * 0.05) : 0;

  const { data: contribution, error } = await db
    .from("contributions")
    .insert({
      gift_id: gift.id,
      contributor_name: name,
      amount_cents: amountCents,
      tip_cents: tipCents,
      voted_option_id: options.length > 1 ? optionId : null,
      note,
      status: "pending",
    })
    .select("id")
    .single();
  if (error || !contribution) return { error: "We couldn't start the payment. Please try again." };

  const h = await headers();
  const origin = `${h.get("x-forwarded-proto") ?? "https"}://${h.get("host")}`;
  const stripe = getStripe();
  const line_items = [
    {
      quantity: 1,
      price_data: {
        currency: "usd",
        unit_amount: amountCents,
        product_data: { name: `Your part of ${gift.recipient_name}'s gift`, description: "Group gift on Salut" },
      },
    },
  ];
  if (tipCents > 0) {
    line_items.push({ quantity: 1, price_data: { currency: "usd", unit_amount: tipCents, product_data: { name: "Tip for Salut", description: "Thank you for supporting Salut" } } });
  }

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items,
    metadata: { contribution_id: contribution.id, gift_id: gift.id },
    success_url: `${origin}/g/${gift.slug}?paid=1`,
    cancel_url: `${origin}/g/${gift.slug}`,
  });

  await db.from("contributions").update({ stripe_session_id: session.id }).eq("id", contribution.id);
  redirect(session.url!);
}
