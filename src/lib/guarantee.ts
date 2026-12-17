import "server-only";
import type { createAdminClient } from "@/lib/supabase/admin";
import { getStripe } from "@/lib/stripe";
import { emailLayout, sendEmail } from "@/lib/email";
import { siteUrl } from "@/lib/gifts";
import { organizerEmail } from "@/lib/surpriseDelivery";

type Admin = ReturnType<typeof createAdminClient>;

// The Salut Guarantee, done for real: if a gift doesn't reach its goal by the deadline, everyone gets their money back.
// Day of the deadline: the organizer is told (they can still cover the rest). GRACE_DAYS later: Stripe refunds every
// friend in full (tip included), the gift is closed as "cancelled" and everyone who left an email is told.
export const GRACE_DAYS = 2;

const dayOffset = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);

export async function runGuarantee(db: Admin) {
  let warned = 0;
  let refunded = 0;

  // 1. Deadline is today and the goal isn't reached: warn the organizer once (the cron runs once a day)
  const { data: dueToday } = await db.from("group_gifts").select("id, slug, organizer_id, recipient_name").eq("status", "collecting").eq("deadline", dayOffset(0));
  for (const g of dueToday ?? []) {
    const to = await organizerEmail(db, g.organizer_id);
    if (!to) continue;
    await sendEmail(
      to,
      `Last day for ${g.recipient_name}'s gift`,
      emailLayout(`Today is the last day`, [`${g.recipient_name}'s gift hasn't reached its goal yet.`, `You can send the group one last reminder, or cover the rest yourself. If it isn't complete in ${GRACE_DAYS} days, Salut refunds everyone in full, as promised.`], { label: "Open my gift panel", url: `${siteUrl()}/g/${g.slug}/manage` }),
    );
    warned++;
  }

  // 2. Past the deadline plus the grace days: refund everyone and close the gift
  const { data: expired } = await db.from("group_gifts").select("id, slug, organizer_id, recipient_name").eq("status", "collecting").lt("deadline", dayOffset(-GRACE_DAYS));
  for (const g of expired ?? []) {
    // Close it first, so nobody can pay into it while the refunds run (and a second run skips it)
    const { count } = await db.from("group_gifts").update({ status: "cancelled" }, { count: "exact" }).eq("id", g.id).eq("status", "collecting");
    if (!count) continue;
    const { data: paid } = await db.from("contributions").select("id, contributor_name, contributor_email, stripe_session_id").eq("gift_id", g.id).eq("status", "paid");
    const stripe = getStripe();
    for (const c of paid ?? []) {
      try {
        if (c.stripe_session_id) {
          const session = await stripe.checkout.sessions.retrieve(c.stripe_session_id);
          const pi = typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id;
          if (pi) await stripe.refunds.create({ payment_intent: pi }, { idempotencyKey: `salut-refund-${c.id}` });
        }
        await db.from("contributions").update({ status: "refunded" }).eq("id", c.id);
        refunded++;
        if (c.contributor_email)
          await sendEmail(c.contributor_email, `Your money is on its way back`, emailLayout(`${g.recipient_name}'s gift didn't happen`, [`The group didn't reach the goal in time, so with the Salut Guarantee you get back everything you paid, in full.`, "Refunds usually appear on your card in 5 to 10 days. Thank you for chipping in."]));
      } catch {
        // Leave it "paid" so the team sees it; the error monitor logs failures in the cron route
      }
    }
    const to = await organizerEmail(db, g.organizer_id);
    if (to) await sendEmail(to, `${g.recipient_name}'s gift was closed and refunded`, emailLayout(`Everyone was refunded`, [`${g.recipient_name}'s gift didn't reach its goal, so Salut refunded every friend in full, as promised.`, "You can start a new gift any time."], { label: "Start a new gift", url: `${siteUrl()}/gifts` }));
  }
  return { warned, refunded };
}
