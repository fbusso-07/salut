import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import type { Tier } from "@/lib/catalog";

export type VenueRow = {
  id: string;
  name: string;
  city: string;
  address: string | null;
  phone: string | null;
  catalog_items: { id: string; title: string; description: string; active: boolean; price_per_person_cents: number | null; max_guests: number | null; tier: Tier; price_cents: number; photo_url: string | null; gallery: string[] }[];
};

export type VoucherRow = {
  id: string;
  code: string;
  status: string;
  booking_at: string | null;
  booking_ref: string | null;
  extra_credit_cents: number;
  guests: number | null;
  catalog_items: { title: string } | null;
  group_gifts: { recipient_name: string } | null;
};

// The signed-in person's venues, read with their own session (Row Level Security).
// Shared by the venue layout and every tab; cache() runs it once per request.
export const getMyVenues = cache(async () => {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { supabase, user: null, venues: [] as VenueRow[] };
  const { data } = await supabase
    .from("venues")
    .select("id, name, city, address, phone, catalog_items(id, title, description, active, price_per_person_cents, max_guests, tier, price_cents, photo_url, gallery)")
    .eq("owner_id", user.id)
    .order("name");
  return { supabase, user, venues: (data ?? []) as VenueRow[] };
});

// Bookings: vouchers for this venue's items (security rules only return this venue's)
export const getMyVouchers = cache(async () => {
  const { supabase, venues } = await getMyVenues();
  const itemIds = venues.flatMap((v) => v.catalog_items.map((i) => i.id));
  if (!itemIds.length) return [] as VoucherRow[];
  const { data } = await supabase
    .from("vouchers")
    .select("id, code, status, booking_at, booking_ref, extra_credit_cents, guests, catalog_items!vouchers_item_id_fkey(title), group_gifts(recipient_name)")
    .in("item_id", itemIds)
    .order("booking_at", { ascending: true, nullsFirst: false });
  return (data ?? []) as unknown as VoucherRow[];
});

// Vouchers with a booked date from now on
export function countUpcoming(vouchers: VoucherRow[]) {
  const now = Date.now();
  return vouchers.filter((v) => v.booking_at && new Date(v.booking_at).getTime() >= now).length;
}

// The next few booked dates still to come (for the Overview). Vouchers are already sorted by date.
export function nextBookings(vouchers: VoucherRow[], limit = 3) {
  const now = Date.now();
  return vouchers.filter((v) => v.status !== "redeemed" && v.booking_at && new Date(v.booking_at).getTime() >= now).slice(0, limit);
}
