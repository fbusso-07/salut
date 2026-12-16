"use server";

import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Deletes one birthday reminder. The id is a random UUID that only travels in that person's own email,
// so it works as the unsubscribe key (no account needed).
export async function stopReminder(form: FormData) {
  const id = String(form.get("id") ?? "");
  if (UUID.test(id)) await createAdminClient().from("birthday_reminders").delete().eq("id", id);
  redirect("/reminders/stop?done=1");
}
