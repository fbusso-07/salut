import "server-only";
import { occasionPhrase } from "@/lib/occasionText";
import type { createAdminClient } from "@/lib/supabase/admin";
import { emailLayout, sendEmail } from "@/lib/email";
import { siteUrl, whatsappShareUrl } from "@/lib/gifts";

type Admin = ReturnType<typeof createAdminClient>;

const today = () => new Date().toISOString().slice(0, 10);
// The ready-made WhatsApp message the organizer sends with one tap (same text as the gift panel button).
const whatsappSurprise = (name: string, token: string) =>
  whatsappShareUrl(`${name}, we have a surprise for you 🥂 Open it here: ${siteUrl()}/surprise/${token}`);
const prettyDate = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", timeZone: "UTC" });

// The organizer's email, or null if they turned off Salut's emails in Settings (profiles.notify_emails).
export async function organizerEmail(db: Admin, organizerId: string) {
  const { data: profile } = await db.from("profiles").select("notify_emails").eq("id", organizerId).maybeSingle();
  if (profile?.notify_emails === false) return null;
  const { data } = await db.auth.admin.getUserById(organizerId);
  return data.user?.email ?? null;
}

// Runs once when the gift is funded: tells the organizer, and sends the surprise now if its day has come.
export async function onGiftFunded(db: Admin, giftId: string) {
  const { data: g } = await db.from("group_gifts").select("id, slug, organizer_id, recipient_name, recipient_email, reveal_on").eq("id", giftId).single();
  if (!g) return;
  const sendsNow = !!g.recipient_email && !(g.reveal_on && g.reveal_on > today());
  const to = sendsNow ? null : await organizerEmail(db, g.organizer_id); // when it goes out now, the "send it on WhatsApp too" email covers this
  if (to) {
    const plan = g.recipient_email
      ? `Salut will email ${g.recipient_name} the surprise on ${prettyDate(g.reveal_on!)}, and remind you that day to send it on WhatsApp too. You don't need to do anything now.`
      : `Give ${g.recipient_name} the surprise yourself: send the link on WhatsApp or print the card with its QR code, both in your gift panel. ${g.recipient_name} adds their own email and you confirm it's them.`;
    await sendEmail(to, `It's funded! ${g.recipient_name}'s gift is ready 🥂`, emailLayout(`${g.recipient_name}'s gift is fully funded`, ["Everyone chipped in and the voucher is ready.", plan], { label: "Open my gift panel", url: `${siteUrl()}/g/${g.slug}/manage` }));
  }
  await deliverDueSurprises(db, giftId);
}

// Sends the surprise email to every recipient whose day has come (or to one gift only).
export async function deliverDueSurprises(db: Admin, onlyGiftId?: string) {
  let q = db
    .from("vouchers")
    .select("id, reveal_token, gift_id, catalog_items(kind), group_gifts!inner(slug, organizer_id, recipient_name, recipient_email, reveal_on, occasion)")
    .is("surprise_sent_at", null)
    .not("group_gifts.recipient_email", "is", null);
  if (onlyGiftId) q = q.eq("gift_id", onlyGiftId);
  const { data } = await q;
  let sent = 0;
  for (const v of data ?? []) {
    const g = v.group_gifts as unknown as { slug: string; organizer_id: string; recipient_name: string; recipient_email: string; reveal_on: string | null; occasion: string | null };
    if (g.reveal_on && g.reveal_on > today()) continue; // not yet
    const r = await sendEmail(
      g.recipient_email,
      `${g.recipient_name}, your friends have a surprise for you 🥂`,
      emailLayout(`${g.recipient_name}, you have a surprise`, [
        `Your friends got together to give you something special${occasionPhrase(g.occasion)}.`,
        (v.catalog_items as unknown as { kind: string } | null)?.kind === "product"
          ? "Open it to see what it is, who it's from, and what's on its way to you."
          : "Open it to see what it is, who it's from, and to choose your date.",
      ], { label: "Open my surprise", url: `${siteUrl()}/surprise/${v.reveal_token}` }),
    );
    if (r.ok) {
      await db.from("vouchers").update({ surprise_sent_at: new Date().toISOString() }).eq("id", v.id);
      sent++;
      // Today's the day: the organizer also sends it on WhatsApp with one tap (the recipient may not check email)
      const to = await organizerEmail(db, g.organizer_id);
      if (to)
        await sendEmail(
          to,
          `Today's the day: send ${g.recipient_name} the surprise on WhatsApp 🥂`,
          emailLayout(`${g.recipient_name}'s surprise is on its way`, [`Everyone chipped in and we just emailed ${g.recipient_name} the surprise.`, "Some people don't check email, so send it on WhatsApp too: one tap opens WhatsApp with the message and link ready. Just pick their chat."], { label: "Send on WhatsApp", url: whatsappSurprise(g.recipient_name, v.reveal_token) }),
        );
    } else if (r.reason !== "no key") {
      // The email service refused it (bad address, blocked...): tell the organizer so they can fix it
      const to = await organizerEmail(db, g.organizer_id);
      if (to) await sendEmail(to, `We couldn't send ${g.recipient_name}'s surprise`, emailLayout(`We couldn't email ${g.recipient_name}`, [`The email service refused ${g.recipient_email}.`, "Send it on WhatsApp now with one tap, and fix the address in your gift panel."], { label: "Send on WhatsApp", url: whatsappSurprise(g.recipient_name, v.reveal_token) }));
    }
  }
  return sent;
}

// Two days after sending, if the surprise wasn't opened, tell the organizer (once).
export async function nudgeOrganizers(db: Admin) {
  const twoDaysAgo = new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString();
  const { data } = await db
    .from("vouchers")
    .select("id, gift_id, group_gifts!inner(slug, organizer_id, recipient_name)")
    .lt("surprise_sent_at", twoDaysAgo)
    .is("surprise_opened_at", null)
    .is("organizer_nudged_at", null);
  let nudged = 0;
  for (const v of data ?? []) {
    const g = v.group_gifts as unknown as { slug: string; organizer_id: string; recipient_name: string };
    const to = await organizerEmail(db, g.organizer_id);
    if (!to) continue;
    const r = await sendEmail(to, `${g.recipient_name} hasn't opened the surprise yet`, emailLayout(`${g.recipient_name} hasn't opened it yet`, ["We emailed the surprise two days ago, but it hasn't been opened. Maybe it went to spam.", "Send it on WhatsApp with one tap from your gift panel."], { label: "Open my gift panel", url: `${siteUrl()}/g/${g.slug}/manage` }));
    if (r.ok) {
      await db.from("vouchers").update({ organizer_nudged_at: new Date().toISOString() }).eq("id", v.id);
      nudged++;
    }
  }
  return nudged;
}
