import "server-only";
import type { createAdminClient } from "@/lib/supabase/admin";
import { emailLayout, sendEmail } from "@/lib/email";
import { siteUrl } from "@/lib/gifts";

type Admin = ReturnType<typeof createAdminClient>;

const today = () => new Date().toISOString().slice(0, 10);
const prettyDate = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", timeZone: "UTC" });

// The organizer's email, or null if they turned off Salut's emails in Settings (profiles.notify_emails).
async function organizerEmail(db: Admin, organizerId: string) {
  const { data: profile } = await db.from("profiles").select("notify_emails").eq("id", organizerId).maybeSingle();
  if (profile?.notify_emails === false) return null;
  const { data } = await db.auth.admin.getUserById(organizerId);
  return data.user?.email ?? null;
}

// Runs once when the gift is funded: tells the organizer, and sends the surprise now if its day has come.
export async function onGiftFunded(db: Admin, giftId: string) {
  const { data: g } = await db.from("group_gifts").select("id, slug, organizer_id, recipient_name, recipient_email, reveal_on").eq("id", giftId).single();
  if (!g) return;
  const to = await organizerEmail(db, g.organizer_id);
  if (to) {
    const plan = g.recipient_email
      ? g.reveal_on && g.reveal_on > today()
        ? `Salut will email ${g.recipient_name} the surprise on ${prettyDate(g.reveal_on)}. You don't need to do anything.`
        : `Salut is emailing ${g.recipient_name} the surprise right now. You don't need to do anything.`
      : `Send ${g.recipient_name} the surprise from your gift panel with one tap on WhatsApp.`;
    await sendEmail(to, `It's funded! ${g.recipient_name}'s gift is ready 🥂`, emailLayout(`${g.recipient_name}'s gift is fully funded`, ["Everyone chipped in and the voucher is ready.", plan], { label: "Open my gift panel", url: `${siteUrl()}/g/${g.slug}/manage` }));
  }
  await deliverDueSurprises(db, giftId);
}

// Sends the surprise email to every recipient whose day has come (or to one gift only).
export async function deliverDueSurprises(db: Admin, onlyGiftId?: string) {
  let q = db
    .from("vouchers")
    .select("id, reveal_token, gift_id, group_gifts!inner(slug, organizer_id, recipient_name, recipient_email, reveal_on, occasion)")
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
      emailLayout(`${g.recipient_name}, you have a surprise`, [`Your friends got together to give you something special${g.occasion ? ` for your ${g.occasion.toLowerCase()}` : ""}.`, "Open it to see what it is, who it's from, and to choose your date."], { label: "Open my surprise", url: `${siteUrl()}/surprise/${v.reveal_token}` }),
    );
    if (r.ok) {
      await db.from("vouchers").update({ surprise_sent_at: new Date().toISOString() }).eq("id", v.id);
      sent++;
    } else if (r.reason !== "no key") {
      // The email service refused it (bad address, blocked...): tell the organizer so they can fix it
      const to = await organizerEmail(db, g.organizer_id);
      if (to) await sendEmail(to, `We couldn't send ${g.recipient_name}'s surprise`, emailLayout(`We couldn't email ${g.recipient_name}`, [`The email service refused ${g.recipient_email}.`, "Check the address in your gift panel, or send the surprise on WhatsApp."], { label: "Open my gift panel", url: `${siteUrl()}/g/${g.slug}/manage` }));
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
