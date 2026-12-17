"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { emailLayout, sendEmail } from "@/lib/email";
import { siteUrl } from "@/lib/gifts";

// "Got a Salut gift?": the recipient lost the email. We resend the surprise link ONLY to that same email address,
// only for surprises already delivered (never spoils one planned for later), at most once an hour per gift.
// The answer is always the same, so nobody can use this form to find out who has a gift.
export async function resendSurpriseLink(_: unknown, form: FormData) {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const same = { done: true, message: "If there's a Salut gift for this email, we just sent you its link. Check your inbox (and spam)." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) return { done: false, message: "Please enter a valid email." };

  const db = createAdminClient();
  const { data } = await db
    .from("vouchers")
    .select("id, reveal_token, link_resent_at, group_gifts!inner(recipient_name, recipient_email)")
    .not("surprise_sent_at", "is", null)
    .ilike("group_gifts.recipient_email", email);
  const hourAgo = Date.now() - 3600 * 1000;
  for (const v of data ?? []) {
    if (v.link_resent_at && new Date(v.link_resent_at).getTime() > hourAgo) continue;
    const g = v.group_gifts as unknown as { recipient_name: string; recipient_email: string };
    const r = await sendEmail(
      g.recipient_email,
      `${g.recipient_name}, here's your Salut surprise again 🥂`,
      emailLayout("Your surprise link", ["You asked us to send your Salut gift again. Here it is."], { label: "Open my surprise", url: `${siteUrl()}/surprise/${v.reveal_token}` }),
    );
    if (r.ok) await db.from("vouchers").update({ link_resent_at: new Date().toISOString() }).eq("id", v.id);
  }
  return same;
}
