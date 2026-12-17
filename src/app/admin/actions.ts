"use server";

import { revalidatePath } from "next/cache";
import { getAdmin, guessCountry, newInviteCode } from "@/lib/admin";
import { createAdminClient } from "@/lib/supabase/admin";
import { emailLayout, sendEmail } from "@/lib/email";
import { siteUrl } from "@/lib/gifts";

async function requireAdmin() {
  const { user, isAdmin } = await getAdmin();
  if (!user || !isAdmin) throw new Error("Not allowed");
  return user;
}

const joinUrl = (code: string) => `${siteUrl()}/venues/join/${code}`;

// Approve: if they applied signed in, their venue is created right away; otherwise they get a personal invite link.
export async function approveApplication(form: FormData) {
  const me = await requireAdmin();
  const id = String(form.get("id") ?? "");
  const db = createAdminClient();
  const { data: app } = await db.from("venue_applications").select("*").eq("id", id).eq("status", "new").maybeSingle();
  if (!app) return;
  const country = guessCountry(app.city);
  const now = new Date().toISOString();

  if (app.user_id) {
    const { data: venue } = await db.from("venues").insert({ name: app.venue_name, city: app.city, country, owner_id: app.user_id, description: app.offer }).select("id").single();
    await db.from("venue_applications").update({ status: "approved", reviewed_at: now, venue_id: venue?.id ?? null }).eq("id", id);
    await sendEmail(
      app.email,
      `Welcome to Salut, ${app.venue_name} 🥂`,
      emailLayout("You're in.", [`${app.venue_name} is approved. Your venue panel is ready: add your first gift, photos and price, and we'll put it live.`], { label: "Open my venue panel", url: `${siteUrl()}/venue` }),
    );
  } else {
    const code = newInviteCode();
    await db.from("venue_invites").insert({ code, created_by: me.id, venue_name: app.venue_name, city: app.city, country, application_id: id });
    await db.from("venue_applications").update({ status: "approved", reviewed_at: now }).eq("id", id);
    await sendEmail(
      app.email,
      `Welcome to Salut, ${app.venue_name} 🥂`,
      emailLayout("You're in.", [`${app.venue_name} is approved. Sign in with Google from this personal link and your venue panel will be ready.`], { label: "Set up my venue", url: joinUrl(code) }),
    );
  }
  revalidatePath("/admin");
}

export async function declineApplication(form: FormData) {
  await requireAdmin();
  const id = String(form.get("id") ?? "");
  await createAdminClient().from("venue_applications").update({ status: "declined", reviewed_at: new Date().toISOString() }).eq("id", id).eq("status", "new");
  revalidatePath("/admin");
}

export type InviteState = { ok: boolean; message: string; url?: string; venue?: string } | null;

// The team goes after a venue: a personal link to send on WhatsApp or by email
export async function createInvite(_: InviteState, form: FormData): Promise<InviteState> {
  const me = await requireAdmin();
  const venue_name = String(form.get("venue_name") ?? "").trim();
  const city = String(form.get("city") ?? "").trim();
  const countryRaw = String(form.get("country") ?? "");
  if (venue_name.length < 2 || venue_name.length > 120) return { ok: false, message: "Add the venue's name." };
  if (city.length < 2 || city.length > 80) return { ok: false, message: "Add the city." };
  const country = countryRaw === "US" || countryRaw === "AR" ? countryRaw : guessCountry(city);
  const code = newInviteCode();
  const { error } = await createAdminClient().from("venue_invites").insert({ code, created_by: me.id, venue_name, city, country });
  if (error) return { ok: false, message: "Couldn't create the link. Try again." };
  revalidatePath("/admin");
  return { ok: true, message: "Link ready. Send it to the owner.", url: joinUrl(code), venue: venue_name };
}
