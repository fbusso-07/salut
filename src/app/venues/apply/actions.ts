"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { emailLayout, sendEmail } from "@/lib/email";

export type ApplyState = { done: boolean; message: string; errors?: Record<string, string> } | null;

const KINDS = ["experience", "product", "both"] as const;
const text = (form: FormData, key: string) => String(form.get(key) ?? "").trim();

// A business applies to list on Salut. Saved in venue_applications (server only) and the Salut team gets an email.
// Approving = create the venue with owner_id = the applicant's account (user_id is saved when they were signed in).
export async function applyAsVenue(_: ApplyState, form: FormData): Promise<ApplyState> {
  // Bots fill every field; people never see this one
  if (text(form, "company_url")) return { done: true, message: "Thanks! We'll be in touch by email." };

  const data = {
    venue_name: text(form, "venue_name"),
    city: text(form, "city"),
    kind: text(form, "kind"),
    offer: text(form, "offer"),
    contact_name: text(form, "contact_name"),
    email: text(form, "email").toLowerCase(),
    phone: text(form, "phone") || null,
    website: text(form, "website") || null,
  };

  const errors: Record<string, string> = {};
  if (data.venue_name.length < 2 || data.venue_name.length > 120) errors.venue_name = "Add the name of your venue.";
  if (data.city.length < 2 || data.city.length > 80) errors.city = "Add your city.";
  if (!KINDS.includes(data.kind as (typeof KINDS)[number])) errors.kind = "Choose what you'd offer.";
  if (data.offer.length < 10) errors.offer = "Tell us a little more (a sentence or two).";
  if (data.offer.length > 1500) errors.offer = "Please keep it under 1,500 characters.";
  if (data.contact_name.length < 2 || data.contact_name.length > 120) errors.contact_name = "Add your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email) || data.email.length > 200) errors.email = "Add a valid email.";
  if (data.phone && data.phone.length > 40) errors.phone = "That phone looks too long.";
  if (data.website && data.website.length > 300) errors.website = "That link looks too long.";
  if (Object.keys(errors).length) return { done: false, message: "Please check the highlighted fields.", errors };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const db = createAdminClient();
  // One application per email per day is plenty (stops accidental double sends and spam)
  const since = new Date(Date.now() - 24 * 3600_000).toISOString();
  const { count } = await db.from("venue_applications").select("id", { count: "exact", head: true }).eq("email", data.email).gte("created_at", since);
  if (count) return { done: true, message: "We already have your application. We'll reply by email." };

  const { error } = await db.from("venue_applications").insert({ ...data, user_id: user?.id ?? null });
  if (error) return { done: false, message: "Something went wrong. Please try again in a minute." };

  const to = process.env.ADMIN_EMAIL ?? process.env.ERROR_ALERT_EMAIL;
  if (to) {
    await sendEmail(
      to,
      `New venue application: ${data.venue_name}`,
      emailLayout("A venue wants to join Salut", [
        `${data.venue_name} · ${data.city} · ${data.kind}`,
        data.offer,
        `Contact: ${data.contact_name}, ${data.email}${data.phone ? `, ${data.phone}` : ""}`,
        data.website ? `Link: ${data.website}` : "",
        user ? "They applied while signed in, so their account can be set as the venue owner." : "They applied without signing in.",
        "Review it in Supabase, table venue_applications.",
      ].filter(Boolean)),
    );
  }
  return { done: true, message: "Thanks! Your application is in. We review every venue by hand and reply by email." };
}
