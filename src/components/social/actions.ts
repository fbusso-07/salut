"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getSurprise } from "@/lib/surprise";
import { claimState } from "@/lib/claim";
import { experienceHappened, isValidBirthday, parseHandle } from "@/lib/social";

export type FormState = { error?: string; ok?: string };

async function currentUser() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return { supabase, user };
}

// ---------- Wishlist (runs with the user's own session: RLS allows only their own rows) ----------
export async function toggleWishlist(itemId: string, save: boolean): Promise<{ saved: boolean; error?: string }> {
  const { supabase, user } = await currentUser();
  if (!user) return { saved: false, error: "signin" };
  if (!/^[0-9a-f-]{36}$/i.test(itemId)) return { saved: !save, error: "Invalid gift." };
  if (save) {
    const { data: item } = await supabase.from("catalog_items").select("id").eq("id", itemId).eq("active", true).maybeSingle();
    if (!item) return { saved: false, error: "This gift isn't available." };
    const { error } = await supabase.from("wishlist_items").upsert({ profile_id: user.id, item_id: itemId }, { onConflict: "profile_id,item_id", ignoreDuplicates: true });
    if (error) return { saved: false, error: "We couldn't save it. Please try again." };
  } else {
    const { error } = await supabase.from("wishlist_items").delete().eq("profile_id", user.id).eq("item_id", itemId);
    if (error) return { saved: true, error: "We couldn't remove it. Please try again." };
  }
  revalidatePath("/account", "layout");
  return { saved: save };
}

export async function removeFromWishlist(form: FormData) {
  await toggleWishlist(String(form.get("item_id") ?? ""), false);
}

// ---------- Edit profile ----------
export async function updateProfile(_prev: FormState, form: FormData): Promise<FormState> {
  const { supabase, user } = await currentUser();
  if (!user) return { error: "Please sign in again." };

  const handle = parseHandle(String(form.get("handle") ?? ""));
  if (!handle) return { error: "Your @handle needs 3–24 characters: lowercase letters, numbers or _." };
  const bio = String(form.get("bio") ?? "").trim().replace(/\s+/g, " ").slice(0, 280) || null;
  const city = String(form.get("city") ?? "").trim().replace(/\s+/g, " ").slice(0, 80) || null;
  const m = Number(form.get("birth_month") || 0);
  const d = Number(form.get("birth_day") || 0);
  let birth: { birth_month: number | null; birth_day: number | null } = { birth_month: null, birth_day: null };
  if (m || d) {
    if (!isValidBirthday(m, d)) return { error: "That birthday doesn't exist. Pick a month and a day (no year needed)." };
    birth = { birth_month: m, birth_day: d };
  }
  const profilePublic = form.get("profile_public") === "on";

  const { data: taken } = await createAdminClient().from("profiles").select("id").eq("handle", handle).neq("id", user.id).maybeSingle();
  if (taken) return { error: `@${handle} is taken. Try another one.` };

  const { error, count } = await supabase
    .from("profiles")
    .update({ handle, bio, city, ...birth, profile_public: profilePublic }, { count: "exact" })
    .eq("id", user.id);
  if (error?.code === "23505") return { error: `@${handle} is taken. Try another one.` };
  if (error || !count) return { error: "We couldn't save your profile. Please try again." };

  revalidatePath("/account", "layout");
  revalidatePath(`/u/${handle}`);
  return { ok: "Your profile is saved." };
}

// ---------- "Remind me before their birthday" (no account needed; emails stay private) ----------
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function remindMe(_prev: FormState, form: FormData): Promise<FormState> {
  if (String(form.get("website") ?? "") !== "") return { ok: "Done! We'll email you two weeks before." }; // honeypot: bots fill every field
  const handle = parseHandle(String(form.get("handle") ?? ""));
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  if (!handle) return { error: "This profile isn't available." };
  if (email.length > 254 || !EMAIL_RE.test(email)) return { error: "Please enter a valid email." };

  const db = createAdminClient();
  const { data: profile } = await db.from("profiles").select("id, birth_month").eq("handle", handle).eq("profile_public", true).maybeSingle();
  if (!profile) return { error: "This profile isn't available." };
  if (!profile.birth_month) return { error: "They haven't added a birthday yet." };

  // Simple rate limit: at most 5 new reminders per profile per email domain per hour, 30 per profile per hour.
  const hourAgo = new Date(Date.now() - 3600_000).toISOString();
  const domain = email.split("@")[1];
  const [{ count: sameDomain }, { count: total }] = await Promise.all([
    db.from("birthday_reminders").select("id", { count: "exact", head: true }).eq("profile_id", profile.id).gte("created_at", hourAgo).ilike("email", `%@${domain.replace(/[%_\\]/g, "\\$&")}`),
    db.from("birthday_reminders").select("id", { count: "exact", head: true }).eq("profile_id", profile.id).gte("created_at", hourAgo),
  ]);
  if ((sameDomain ?? 0) >= 5 || (total ?? 0) >= 30) return { error: "Too many reminders right now. Please try again in an hour." };

  const { error } = await db.from("birthday_reminders").upsert({ profile_id: profile.id, email }, { onConflict: "profile_id,email", ignoreDuplicates: true });
  if (error) return { error: "We couldn't save your reminder. Please try again." };
  return { ok: "Done! We'll email you two weeks before their birthday." };
}

// ---------- Share a Moment (only the recipient who claimed the gift, only after the experience) ----------
const PHOTO_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const MAX_PHOTO = 5 * 1024 * 1024;

function looksLikeImage(bytes: Uint8Array, type: string) {
  if (type === "image/jpeg") return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (type === "image/png") return bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  if (type === "image/webp") return String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP";
  return false;
}

export async function shareMoment(_prev: FormState, form: FormData): Promise<FormState> {
  const token = String(form.get("token") ?? "");
  const s = await getSurprise(token);
  if (!s) return { error: "This gift link is not valid." };
  if ((await claimState(token, s.voucher.claim_hash)) !== "mine") return { error: "Only the person who received this gift can share a Moment." };
  if (!experienceHappened(s.voucher, Date.now())) return { error: "You can share a Moment after you've enjoyed your gift." };

  const caption = String(form.get("caption") ?? "").trim().replace(/\s+/g, " ").slice(0, 280) || null;
  const visibility = String(form.get("visibility") ?? "public");
  if (!["public", "givers", "private"].includes(visibility)) return { error: "Choose who can see it." };

  const db = createAdminClient();
  const { data: existing } = await db.from("moments").select("photo_path").eq("voucher_id", s.voucher.id).maybeSingle();

  let photoPath = existing?.photo_path as string | undefined;
  const file = form.get("photo");
  if (file instanceof File && file.size > 0) {
    const ext = PHOTO_TYPES[file.type];
    if (!ext) return { error: "Use a JPG, PNG or WebP photo." };
    if (file.size > MAX_PHOTO) return { error: "The photo is larger than 5 MB." };
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (!looksLikeImage(bytes, file.type)) return { error: "That file doesn't look like a photo." };
    // Random, unguessable name: the bucket is public-read but can't be listed.
    const path = `${s.voucher.id}/${randomUUID()}.${ext}`;
    const { error: upErr } = await db.storage.from("moments-photos").upload(path, bytes, { contentType: file.type, upsert: false });
    if (upErr) return { error: "We couldn't upload your photo. Please try again." };
    photoPath = path;
  }
  if (!photoPath) return { error: "Add a photo of your Moment." };

  const { error } = await db.from("moments").upsert({ voucher_id: s.voucher.id, photo_path: photoPath, caption, visibility }, { onConflict: "voucher_id" });
  if (error) return { error: "We couldn't save your Moment. Please try again." };
  if (existing?.photo_path && existing.photo_path !== photoPath) await db.storage.from("moments-photos").remove([existing.photo_path as string]);

  revalidatePath(`/surprise/${token}`);
  revalidatePath("/moments");
  const who = visibility === "public" ? "Everyone can see it on Salut." : visibility === "givers" ? "Only the friends who gifted it can see it." : "Only you can see it.";
  return { ok: `Your Moment is saved. ${who}` };
}
