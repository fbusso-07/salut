import "server-only";
import type { createAdminClient } from "@/lib/supabase/admin";
import { siteUrl } from "@/lib/gifts";
import { emailLayout, sendEmail } from "@/lib/email";
import { birthdayLabel, nextBirthday } from "@/lib/social";

type Admin = ReturnType<typeof createAdminClient>;

// ---------- Daily cron: "Remind me before their birthday" ----------
// For each public profile whose birthday is in exactly 14 days, emails every reminder address once per year.
export async function sendBirthdayReminders(db: Admin, todayIso = new Date().toISOString().slice(0, 10)) {
  const { data } = await db
    .from("birthday_reminders")
    .select("id, email, last_sent_year, profiles!inner(handle, full_name, birth_month, birth_day, profile_public)")
    .eq("profiles.profile_public", true)
    .not("profiles.birth_month", "is", null);

  let sent = 0;
  for (const r of data ?? []) {
    const p = r.profiles as unknown as { handle: string; full_name: string | null; birth_month: number | null; birth_day: number | null };
    if (!p.birth_month || !p.birth_day) continue;
    const { days, year } = nextBirthday(p.birth_month, p.birth_day, todayIso);
    if (days !== 14 || r.last_sent_year === year) continue;
    const name = (p.full_name ?? "").trim().split(/\s+/)[0] || `@${p.handle}`;
    const res = await sendEmail(
      r.email,
      `${name}'s birthday is in two weeks 🥂`,
      emailLayout(
        `${name}'s birthday is on ${birthdayLabel(p.birth_month, p.birth_day)}`,
        [
          `You asked us to remind you. ${name}'s birthday is in two weeks: just enough time to get friends together.`,
          "Open their wishlist, pick an experience and share one link so everyone chips in.",
          "You get this because this email asked for a reminder on their Salut profile. We send it once a year, two weeks before.",
        ],
        { label: "Start the group gift", url: `${siteUrl()}/u/${p.handle}` },
        { label: "Stop these reminders", url: `${siteUrl()}/reminders/stop?id=${r.id}` },
      ),
    );
    if (res.ok) {
      await db.from("birthday_reminders").update({ last_sent_year: year }).eq("id", r.id);
      sent++;
    }
  }
  return sent;
}
