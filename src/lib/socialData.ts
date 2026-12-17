import "server-only";
import { connection } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { ITEM_SELECT, type CatalogItem } from "@/lib/catalog";
import { experienceHappened, giversText, niceName, type LevelKey } from "@/lib/social";

// Server-side reads for the social layer. Public pages read with the admin client and return only
// what anyone may see (never emails, amounts or private Moments).

export type PublicProfile = {
  id: string;
  handle: string;
  full_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  city: string | null;
  birth_month: number | null;
  birth_day: number | null;
};
const PROFILE_PUBLIC_COLS = "id, handle, full_name, avatar_url, bio, city, birth_month, birth_day";

export async function getPublicProfile(handle: string): Promise<PublicProfile | null> {
  if (!/^[a-z0-9_]{3,24}$/.test(handle)) return null;
  const { data } = await createAdminClient().from("profiles").select(PROFILE_PUBLIC_COLS).eq("handle", handle).eq("profile_public", true).maybeSingle();
  return (data as PublicProfile | null) ?? null;
}

export function displayName(p: { full_name: string | null; handle: string }) {
  return p.full_name?.trim() ? niceName(p.full_name) : `@${p.handle}`;
}
export function firstName(p: { full_name: string | null; handle: string }) {
  return p.full_name?.trim() ? niceName(p.full_name).split(/\s+/)[0] : `@${p.handle}`;
}

export type WishlistEntry = { id: string; created_at: string; item: CatalogItem };

// A profile's wishlist (active catalog items only), newest first.
export async function getWishlist(profileId: string): Promise<WishlistEntry[]> {
  const { data } = await createAdminClient()
    .from("wishlist_items")
    .select(`id, created_at, catalog_items!inner(${ITEM_SELECT}, active)`)
    .eq("profile_id", profileId)
    .eq("catalog_items.active", true)
    .order("created_at", { ascending: false });
  return (data ?? []).map((r) => ({ id: r.id as string, created_at: r.created_at as string, item: r.catalog_items as unknown as CatalogItem }));
}

// Gifts this person organized that were fully funded (the base of member levels).
export async function fundedGiftsOrganized(profileId: string) {
  const { count } = await createAdminClient().from("group_gifts").select("id", { count: "exact", head: true }).eq("organizer_id", profileId).in("status", ["funded", "redeemed"]);
  return count ?? 0;
}

// Distinct gifts this person chipped in to, matched by the email they paid with (Stripe checkout email).
export async function giftsChippedIn(email: string | undefined | null) {
  if (!email) return 0;
  const { data } = await createAdminClient().from("contributions").select("gift_id").eq("status", "paid").ilike("contributor_email", email.replace(/[%_\\]/g, "\\$&"));
  return new Set((data ?? []).map((c) => c.gift_id as string)).size;
}

// ---------- Moments ----------
export type MomentView = {
  id: string;
  photoUrl: string;
  caption: string | null;
  visibility: "public" | "givers" | "private";
  createdAt: string;
  recipientName: string;
  itemSlug: string;
  itemTitle: string;
  giversCount: number;
  giversText: string;
};

const MOMENT_SELECT =
  "id, photo_path, caption, visibility, created_at, vouchers!inner(gift_id, catalog_items!vouchers_item_id_fkey(slug, title), group_gifts!inner(recipient_name, organizer_id))";

type MomentRow = {
  id: string;
  photo_path: string;
  caption: string | null;
  visibility: MomentView["visibility"];
  created_at: string;
  vouchers: { gift_id: string; catalog_items: { slug: string; title: string } | null; group_gifts: { recipient_name: string; organizer_id: string } };
};

async function toViews(rows: MomentRow[]): Promise<MomentView[]> {
  if (rows.length === 0) return [];
  const db = createAdminClient();
  const giftIds = [...new Set(rows.map((r) => r.vouchers.gift_id))];
  const { data: paid } = await db.from("contributions").select("gift_id, contributor_name").in("gift_id", giftIds).eq("status", "paid").order("created_at");
  const byGift = new Map<string, string[]>();
  for (const c of paid ?? []) byGift.set(c.gift_id as string, [...(byGift.get(c.gift_id as string) ?? []), c.contributor_name as string]);
  return rows.map((r) => {
    const names = byGift.get(r.vouchers.gift_id) ?? [];
    return {
      id: r.id,
      photoUrl: db.storage.from("moments-photos").getPublicUrl(r.photo_path).data.publicUrl,
      caption: r.caption,
      visibility: r.visibility,
      createdAt: r.created_at,
      recipientName: r.vouchers.group_gifts.recipient_name.trim().split(/\s+/)[0],
      itemSlug: r.vouchers.catalog_items?.slug ?? "",
      itemTitle: r.vouchers.catalog_items?.title ?? "An experience",
      giversCount: names.length,
      giversText: giversText(names),
    };
  });
}

// Latest public Moments for the feed and the home strip.
export async function getPublicMoments(limit = 24) {
  await connection(); // read at request time (fresh Moments; the secret key only exists on the server at runtime)
  try {
    const { data } = await createAdminClient().from("moments").select(MOMENT_SELECT).eq("visibility", "public").order("created_at", { ascending: false }).limit(limit);
    return toViews((data ?? []) as unknown as MomentRow[]);
  } catch {
    return []; // never break the Home page: show the empty state instead
  }
}

// Moments from gifts a person organized. The organizer is one of the givers, so they also see "givers" ones;
// visitors of a public profile see only public ones. "Just me" (private) Moments are never shown here.
export async function getOrganizerMoments(profileId: string, includeGivers: boolean, limit = 24) {
  const { data } = await createAdminClient()
    .from("moments")
    .select(MOMENT_SELECT)
    .eq("vouchers.group_gifts.organizer_id", profileId)
    .in("visibility", includeGivers ? ["public", "givers"] : ["public"])
    .order("created_at", { ascending: false })
    .limit(limit);
  return toViews((data ?? []) as unknown as MomentRow[]);
}

// The recipient's own Moment for a voucher (shown back in the form on the surprise page).
export async function getMomentForVoucher(voucherId: string) {
  const db = createAdminClient();
  const { data } = await db.from("moments").select("photo_path, caption, visibility").eq("voucher_id", voucherId).maybeSingle();
  if (!data) return null;
  return { photoUrl: db.storage.from("moments-photos").getPublicUrl(data.photo_path as string).data.publicUrl, caption: data.caption as string | null, visibility: data.visibility as MomentView["visibility"] };
}

// True once the experience happened (used, or the booked date is past). Never before.
export function canShareMomentNow(voucher: { status: string; booking_at: string | null }) {
  return experienceHappened(voucher, Date.now());
}

// ---------- Perks ----------
export type Perk = { id: string; title: string; min_level: Exclude<LevelKey, "invite">; venue: { name: string; city: string } | null };
export async function getPerks(): Promise<Perk[]> {
  const { data } = await createAdminClient().from("venue_perks").select("id, title, min_level, venues(name, city)").order("min_level").order("created_at");
  return (data ?? []).map((p) => ({ id: p.id as string, title: p.title as string, min_level: p.min_level as Perk["min_level"], venue: p.venues as unknown as Perk["venue"] }));
}

// ---------- Profile stats (all from real data) ----------
export type ProfileStats = {
  organized: number; // fully funded group gifts organized
  friends: number; // distinct friends who paid into those gifts
  givenCents: number; // total the groups gave (private: only the owner sees it)
  cities: string[]; // cities of the gifts organized
  enjoyed: number; // gifts already used (experience happened / piece delivered)
  thisYear: { organized: number; friends: number };
  memberNo: number;
  memberSince: string | null; // ISO
};

export async function getProfileStats(profileId: string): Promise<ProfileStats> {
  const db = createAdminClient();
  const year = new Date().getUTCFullYear();
  const [{ data: gifts }, { data: me }] = await Promise.all([
    db
      .from("group_gifts")
      .select("id, created_at, status, vouchers(status, catalog_items!vouchers_item_id_fkey(city))")
      .eq("organizer_id", profileId)
      .in("status", ["funded", "redeemed"]),
    db.from("profiles").select("created_at").eq("id", profileId).maybeSingle(),
  ]);
  const list = (gifts ?? []) as unknown as { id: string; created_at: string; status: string; vouchers: { status: string; catalog_items: { city: string } | null } | { status: string; catalog_items: { city: string } | null }[] | null }[];
  const ids = list.map((g) => g.id);
  const { data: pays } = ids.length
    ? await db.from("contributions").select("gift_id, contributor_name, contributor_email, amount_cents").eq("status", "paid").in("gift_id", ids)
    : { data: [] as { gift_id: string; contributor_name: string; contributor_email: string | null; amount_cents: number }[] };
  const who = (c: { contributor_name: string; contributor_email: string | null }) => (c.contributor_email ?? c.contributor_name).trim().toLowerCase();
  const thisYearIds = new Set(list.filter((g) => new Date(g.created_at).getUTCFullYear() === year).map((g) => g.id));
  const cities = new Set<string>();
  let enjoyed = 0;
  for (const g of list) {
    const v = Array.isArray(g.vouchers) ? g.vouchers[0] : g.vouchers;
    if (v?.catalog_items?.city) cities.add(v.catalog_items.city);
    if (g.status === "redeemed" || v?.status === "redeemed") enjoyed++;
  }
  const createdAt = (me?.created_at as string | undefined) ?? null;
  const { count: before } = createdAt ? await db.from("profiles").select("id", { count: "exact", head: true }).lte("created_at", createdAt) : { count: 0 };
  return {
    organized: list.length,
    friends: new Set((pays ?? []).map(who)).size,
    givenCents: (pays ?? []).reduce((n, c) => n + c.amount_cents, 0),
    cities: [...cities].sort(),
    enjoyed,
    thisYear: { organized: thisYearIds.size, friends: new Set((pays ?? []).filter((c) => thisYearIds.has(c.gift_id)).map(who)).size },
    memberNo: before ?? 1,
    memberSince: createdAt,
  };
}
