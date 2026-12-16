import { getStripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import { issueVoucher } from "@/lib/vouchers";
import { onGiftFunded } from "@/lib/surpriseDelivery";

// Stripe calls this URL ("webhook") when a payment finishes. We check the signature so
// nobody can fake a payment, mark the contribution as paid, and close the gift when the goal is reached.
export async function POST(request: Request) {
  const stripe = getStripe();
  const body = await request.text();
  const signature = request.headers.get("stripe-signature") ?? "";

  let event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET ?? "");
  } catch {
    return new Response("Invalid signature", { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    if (session.metadata?.type === "upgrade") {
      await applyUpgrade(session.metadata, session.payment_status);
      return Response.json({ received: true });
    }
    const contributionId = session.metadata?.contribution_id;
    const giftId = session.metadata?.gift_id;
    if (contributionId && giftId && session.payment_status === "paid") {
      const db = createAdminClient();
      // Only pending -> paid, so a repeated webhook can't count a payment twice
      await db.from("contributions").update({ status: "paid", contributor_email: session.customer_details?.email ?? null }).eq("id", contributionId).eq("status", "pending");
      await closeGiftIfFunded(db, giftId);
    }
  }
  return Response.json({ received: true });
}

async function closeGiftIfFunded(db: ReturnType<typeof createAdminClient>, giftId: string) {
  const { data: gift } = await db.from("group_gifts").select("id, goal_cents, status, gift_options(id, item_id, position)").eq("id", giftId).single();
  if (!gift) return;
  if (gift.status !== "collecting") {
    if (gift.status === "funded") await issueVoucher(db, giftId); // make sure the voucher exists
    return;
  }

  const { data: paid } = await db.from("contributions").select("amount_cents, voted_option_id").eq("gift_id", giftId).eq("status", "paid");
  const raised = (paid ?? []).reduce((sum, c) => sum + c.amount_cents, 0);
  if (raised < gift.goal_cents) return;

  // Winner = most voted option; a tie goes to the organizer's first choice (lowest position)
  const options = (gift.gift_options as { id: string; item_id: string; position: number }[]).sort((a, b) => a.position - b.position);
  const votes = new Map<string, number>();
  for (const c of paid ?? []) if (c.voted_option_id) votes.set(c.voted_option_id, (votes.get(c.voted_option_id) ?? 0) + 1);
  let winner = options[0];
  for (const o of options) if ((votes.get(o.id) ?? 0) > (votes.get(winner.id) ?? 0)) winner = o;

  const { count } = await db.from("group_gifts").update({ status: "funded", winning_item_id: winner.item_id }, { count: "exact" }).eq("id", giftId).eq("status", "collecting");
  await issueVoucher(db, giftId);
  // Only the call that actually closed the gift sends the emails (webhooks can arrive twice)
  if (count) await onGiftFunded(db, giftId);
}

// The recipient paid the difference to upgrade their gift at the same venue
async function applyUpgrade(meta: Record<string, string>, paymentStatus: string) {
  if (paymentStatus !== "paid" || !meta.voucher_id || !meta.item_id) return;
  const db = createAdminClient();
  const { data: v } = await db.from("vouchers").select("booking_at").eq("id", meta.voucher_id).single();
  await db
    .from("vouchers")
    .update({ item_id: meta.item_id, guests: Number(meta.guests) || null, extra_credit_cents: 0, status: v?.booking_at ? "booked" : "changed" }) // keeps the date already booked
    .eq("id", meta.voucher_id);
}
