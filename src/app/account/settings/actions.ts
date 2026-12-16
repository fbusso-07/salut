"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type SettingsState = { error?: string; ok?: string };

// Runs with the signed-in person's own session: Row Level Security only lets them update their own profile.
export async function updateSettings(_prev: SettingsState, form: FormData): Promise<SettingsState> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Please sign in again." };

  const fullName = String(form.get("full_name") ?? "").trim().replace(/\s+/g, " ").slice(0, 80);
  const notifyEmails = form.get("notify_emails") === "on";
  if (!fullName) return { error: "Add the name friends know you by." };

  const { error, count } = await supabase
    .from("profiles")
    .update({ full_name: fullName, notify_emails: notifyEmails }, { count: "exact" })
    .eq("id", user.id);
  if (error || !count) return { error: "We couldn't save your settings. Please try again." };

  revalidatePath("/account", "layout");
  return { ok: "Your settings are saved." };
}
