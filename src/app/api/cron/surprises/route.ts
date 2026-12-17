import { createAdminClient } from "@/lib/supabase/admin";
import { deliverDueSurprises, nudgeOrganizers } from "@/lib/surpriseDelivery";
import { sendBirthdayReminders } from "@/lib/birthdayReminders";
import { runGuarantee } from "@/lib/guarantee";

// Vercel Cron calls this every day (see vercel.json): sends the surprises whose day has come
// reminds organizers when a surprise wasn't opened, and keeps the Salut Guarantee (refunds when a gift doesn't happen). Vercel signs the call with CRON_SECRET.
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return new Response("Unauthorized", { status: 401 });
  const db = createAdminClient();
  const sent = await deliverDueSurprises(db);
  const nudged = await nudgeOrganizers(db);
  const birthdayReminders = await sendBirthdayReminders(db); // "Remind me before their birthday", 14 days before
  const guarantee = await runGuarantee(db); // deadline passed without reaching the goal: warn, then refund everyone
  return Response.json({ sent, nudged, birthdayReminders, guarantee });
}
