"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

// The invited owner, signed in with Google, claims the invite: their venue is created and the panel opens.
export async function claimInvite(form: FormData) {
  const code = String(form.get("code") ?? "");
  if (!/^[a-z0-9]{10,32}$/.test(code)) redirect("/venues");
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect(`/venues/join/${code}`);

  const db = createAdminClient();
  // Mark it used first, only if still unused and not expired (so two clicks can't create two venues)
  const { data: invite } = await db
    .from("venue_invites")
    .update({ used_by: user.id, used_at: new Date().toISOString() })
    .eq("code", code)
    .is("used_at", null)
    .gt("expires_at", new Date().toISOString())
    .select("code, venue_name, city, country, application_id")
    .maybeSingle();
  if (!invite) redirect(`/venues/join/${code}`);

  const { data: venue } = await db.from("venues").insert({ name: invite.venue_name, city: invite.city, country: invite.country, owner_id: user.id }).select("id").single();
  await db.from("venue_invites").update({ venue_id: venue?.id ?? null }).eq("code", code);
  if (invite.application_id) await db.from("venue_applications").update({ venue_id: venue?.id ?? null }).eq("id", invite.application_id);
  redirect("/venue?welcome=1");
}
