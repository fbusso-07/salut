"use server";

import { revalidatePath, updateTag } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { CATEGORY_OCCASIONS, TIERS, guessCategory, type Tier } from "@/lib/catalog";

export type VenueState = { error?: string; ok?: string };

// All these run with the signed-in venue's own session: Row Level Security only lets
// a venue change its own items and its own vouchers.

export async function updateItem(_prev: VenueState, form: FormData): Promise<VenueState> {
  const supabase = await createClient();
  const id = String(form.get("id"));
  const price = Math.round(Number(form.get("price")) * 100);
  const description = String(form.get("description") ?? "").trim().slice(0, 400);
  const active = form.get("active") === "on";
  if (!Number.isFinite(price) || price < 1000) return { error: "Price must be at least US$10." };
  if (!description) return { error: "Add a description." };
  const { data: cur } = await supabase.from("catalog_items").select("guests").eq("id", id).single();
  const { error, count } = await supabase.from("catalog_items").update({ price_cents: price, description, active, ...sizeFields(form, cur?.guests ?? 1) }, { count: "exact" }).eq("id", id);
  if (error || !count) return { error: "Couldn't save. Is this your item?" };
  revalidatePath("/venue", "layout");
  updateTag("catalog"); // Home and showcase pages show the new photo/price right away
  return { ok: "Saved" };
}

export async function addItem(_prev: VenueState, form: FormData): Promise<VenueState> {
  const supabase = await createClient();
  const venueId = String(form.get("venue_id"));
  const title = String(form.get("title") ?? "").trim().slice(0, 80);
  const description = String(form.get("description") ?? "").trim().slice(0, 400);
  const includes = String(form.get("includes") ?? "").split(",").map((x) => x.trim()).filter(Boolean).slice(0, 8);
  const kind = form.get("kind") === "product" ? "product" : "experience";
  const tier = String(form.get("tier")) as Tier;
  const price = Math.round(Number(form.get("price")) * 100);
  const guests = Math.max(1, Math.min(20, Number(form.get("guests") ?? 2)));

  if (!title || !description) return { error: "Add a title and a description." };
  if (!TIERS.includes(tier)) return { error: "Choose a level." };
  if (!Number.isFinite(price) || price < 1000) return { error: "Price must be at least US$10." };

  const { data: venue } = await supabase.from("venues").select("city, country").eq("id", venueId).single();
  if (!venue) return { error: "Venue not found." };
  const slug = `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}-${Math.random().toString(36).slice(2, 6)}`;

  const { error } = await supabase.from("catalog_items").insert({
    slug, venue_id: venueId, kind, tier, title, description, includes, city: venue.city, country: venue.country, price_cents: price, guests, ...sizeFields(form, guests),
    category: guessCategory(kind, title), occasions: CATEGORY_OCCASIONS[guessCategory(kind, title)],
  });
  if (error) return { error: "Couldn't publish. Is this your venue?" };
  revalidatePath("/venue", "layout");
  updateTag("catalog"); // Home and showcase pages show the new photo/price right away
  return { ok: "Published! Now add a photo to it below." };
}

export async function markRedeemed(form: FormData) {
  const supabase = await createClient();
  await supabase.from("vouchers").update({ status: "redeemed" }).eq("id", String(form.get("id")));
  revalidatePath("/venue", "layout");
  updateTag("catalog"); // Home and showcase pages show the new photo/price right away
}

// Price per extra person + max people, for the "how many people" selector. Empty = fixed size.
function sizeFields(form: FormData, guests: number) {
  const pp = Math.round(Number(form.get("per_person") || 0) * 100);
  const max = Math.max(guests, Math.min(30, Number(form.get("max_guests") || guests)));
  return pp > 0 ? { price_per_person_cents: pp, min_guests: 1, max_guests: max } : { price_per_person_cents: null, min_guests: 1, max_guests: guests };
}

// Address and phone go on the PDF ticket the recipient shows on the day.
export async function updateVenueContact(_prev: VenueState, form: FormData): Promise<VenueState> {
  const supabase = await createClient();
  const address = String(form.get("address") ?? "").trim().slice(0, 160) || null;
  const phone = String(form.get("phone") ?? "").trim().slice(0, 40) || null;
  const { error, count } = await supabase.from("venues").update({ address, phone }, { count: "exact" }).eq("id", String(form.get("id")));
  if (error || !count) return { error: "Couldn't save. Is this your venue?" };
  revalidatePath("/venue", "layout");
  updateTag("catalog"); // Home and showcase pages show the new photo/price right away
  return { ok: "Saved" };
}

// "Check a code": the venue types the code from the ticket (or the QR text) and sees who it is for.
// Security rules only return vouchers of this venue's own gifts.
export type CheckResult = {
  error?: string;
  voucher?: { id: string; code: string; status: string; booking_at: string | null; booking_ref: string | null; guests: number | null; extra_credit_cents: number; title: string; recipient: string };
};

export async function checkCode(_prev: CheckResult, form: FormData): Promise<CheckResult> {
  const raw = String(form.get("code") ?? "").toUpperCase();
  const code = raw.match(/SALUT-[A-Z0-9]{4}/)?.[0];
  if (!code) return { error: "Type the code from the ticket, like SALUT-A834." };
  const supabase = await createClient();
  const { data: v } = await supabase
    .from("vouchers")
    .select("id, code, status, booking_at, booking_ref, guests, extra_credit_cents, catalog_items!vouchers_item_id_fkey(title), group_gifts(recipient_name)")
    .eq("code", code)
    .maybeSingle();
  if (!v) return { error: `${code} is not a voucher for your venue.` };
  return {
    voucher: {
      id: v.id, code: v.code, status: v.status, booking_at: v.booking_at, booking_ref: v.booking_ref, guests: v.guests, extra_credit_cents: v.extra_credit_cents,
      title: (v.catalog_items as unknown as { title: string } | null)?.title ?? "",
      recipient: (v.group_gifts as unknown as { recipient_name: string } | null)?.recipient_name ?? "",
    },
  };
}

// Member perks: what this venue offers Habitué / Maison members (paid by the venue, never by Salut).
// Row Level Security only lets a venue owner add or remove perks of their own venue.
export async function addPerk(form: FormData) {
  const venueId = String(form.get("venue_id") ?? "");
  const title = String(form.get("title") ?? "").trim().slice(0, 120);
  const level = String(form.get("min_level") ?? "");
  if (title.length < 3 || !["habitue", "maison"].includes(level)) return;
  const supabase = await createClient();
  await supabase.from("venue_perks").insert({ venue_id: venueId, title, min_level: level });
  revalidatePath("/venue", "layout");
  updateTag("catalog"); // Home and showcase pages show the new photo/price right away
  revalidatePath("/account");
}

export async function removePerk(form: FormData) {
  const supabase = await createClient();
  await supabase.from("venue_perks").delete().eq("id", String(form.get("id") ?? ""));
  revalidatePath("/venue", "layout");
  updateTag("catalog"); // Home and showcase pages show the new photo/price right away
  revalidatePath("/account");
}

// Main photo uploaded from the browser: refresh the cached Home/showcase photos right away
export async function refreshCatalog() {
  updateTag("catalog");
}

const STORAGE_PREFIX = "https://gdskslttxcxjptcrkadw.supabase.co/storage/v1/object/public/catalog-photos/";

// Gallery: up to 4 extra photos. Row Level Security only lets the venue's owner update its items.
export async function addGalleryPhoto(itemId: string, url: string) {
  if (!url.startsWith(STORAGE_PREFIX)) return { error: "Invalid photo." };
  const supabase = await createClient();
  const { data: item } = await supabase.from("catalog_items").select("gallery").eq("id", itemId).single();
  if (!item) return { error: "Gift not found." };
  const gallery = (item.gallery as string[]) ?? [];
  if (gallery.length >= 4) return { error: "Up to 4 extra photos." };
  const { error } = await supabase.from("catalog_items").update({ gallery: [...gallery, url] }).eq("id", itemId);
  if (error) return { error: "Couldn't save. Is this your venue?" };
  revalidatePath("/venue", "layout");
  updateTag("catalog");
  return {};
}

export async function removeGalleryPhoto(itemId: string, url: string) {
  const supabase = await createClient();
  const { data: item } = await supabase.from("catalog_items").select("gallery").eq("id", itemId).single();
  if (!item) return { error: "Gift not found." };
  const { error } = await supabase.from("catalog_items").update({ gallery: ((item.gallery as string[]) ?? []).filter((u) => u !== url) }).eq("id", itemId);
  if (error) return { error: "Couldn't remove it." };
  revalidatePath("/venue", "layout");
  updateTag("catalog");
  return {};
}
