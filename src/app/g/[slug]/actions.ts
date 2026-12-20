"use server";

import { niceName } from "@/lib/social";
import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { getStripe } from "@/lib/stripe";
import { minContributionCents, siteUrl } from "@/lib/gifts";
import { emailLayout, sendEmail } from "@/lib/email";

export type PayState = { error?: string; clientSecret?: string };

// A friend chips in: we save a "pending" contribution, open Stripe Checkout,
// and the webhook marks it "paid" once Stripe confirms the card was charged.
export async function startPayment(_prev: PayState, form: FormData): Promise<PayState> {
  const slug = String(form.get("slug") ?? "");
  const name = niceName(String(form.get("name") ?? "").trim().slice(0, 60));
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
  if (gift.status === "cancelled") return { error: "This gift was closed and everyone was refunded." };
  if (gift.status !== "collecting") return { error: "This gift is already complete. Thank you!" };

  // Flexible amount: at least half the suggestion (and US$5), at most the whole gift
  const minCents = minContributionCents(gift.goal_cents, gift.expected_people);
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

  const origin = siteUrl(); // never built from request headers, so a forged Host can't change where Stripe sends people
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

  const back = `${origin}/g/${gift.slug}?paid=${contribution.id}`;
  // With the publishable key set, Stripe's form opens INSIDE the gift page (embedded Checkout), like the big apps.
  // Without it, the friend goes to Stripe's own page and comes back (same webhook either way).
  const embedded = Boolean(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY);
  const session = await stripe.checkout.sessions.create(
    embedded
      ? { mode: "payment", ui_mode: "embedded_page", line_items, metadata: { contribution_id: contribution.id, gift_id: gift.id }, return_url: back }
      : { mode: "payment", line_items, metadata: { contribution_id: contribution.id, gift_id: gift.id }, success_url: back, cancel_url: `${origin}/g/${gift.slug}` },
  );

  await db.from("contributions").update({ stripe_session_id: session.id }).eq("id", contribution.id);
  if (embedded && session.client_secret) return { clientSecret: session.client_secret };
  redirect(session.url!);
}

// A friend says the recipient's email looks wrong: count it and tell the organizer (first time only).
export async function flagContact(slug: string) {
  const db = createAdminClient();
  const { data: g } = await db.from("group_gifts").select("id, slug, organizer_id, recipient_name, contact_flags").eq("slug", slug).maybeSingle();
  if (!g) return;
  await db.from("group_gifts").update({ contact_flags: g.contact_flags + 1 }).eq("id", g.id);
  if (g.contact_flags === 0) {
    // Respect the organizer's "Email me about my gifts" setting
    const { data: profile } = await db.from("profiles").select("notify_emails").eq("id", g.organizer_id).maybeSingle();
    const to = profile?.notify_emails === false ? null : (await db.auth.admin.getUserById(g.organizer_id)).data.user?.email;
    if (to) {
      await sendEmail(to, `Please check ${g.recipient_name}'s email`, emailLayout(`Is ${g.recipient_name}'s email right?`, [`A friend who chipped in thinks the email where Salut will send the surprise may be wrong.`, "Check it in your gift panel and fix it if needed."], { label: "Check it", url: `${siteUrl()}/g/${g.slug}/manage` }));
    }
  }
}
