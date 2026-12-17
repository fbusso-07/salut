import "server-only";
import { cache } from "react";
import { randomBytes } from "node:crypto";
import { createClient } from "@/lib/supabase/server";

// Is the signed-in person on the Salut team? (table admins; each person can only read their own row)
export const getAdmin = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { user: null, isAdmin: false };
  const { data } = await supabase.from("admins").select("user_id").eq("user_id", user.id).maybeSingle();
  return { user, isAdmin: !!data };
});

// Unguessable invite code, lowercase letters and digits (matches the venue_invites check)
export function newInviteCode() {
  const abc = "abcdefghijkmnpqrstuvwxyz23456789";
  return Array.from(randomBytes(16), (b) => abc[b % abc.length]).join("");
}

// Argentina for our Argentine cities, United States otherwise
export function guessCountry(city: string): "US" | "AR" {
  return /buenos aires|mendoza|c[oó]rdoba|rosario|bariloche|salta|argentin/i.test(city) ? "AR" : "US";
}
