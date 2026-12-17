import { CATEGORIES, CITIES, OCCASIONS, TIERS, type CatalogItem, type Category, type Tier } from "@/lib/catalog";

// Catalog filters, shared by the server (what /gifts shows) and the filter panel (its live "Show N gifts" count),
// so both always agree. Every filter travels in the link (?occasion=wedding&city=new-york&price=75-150&people=4).

export type PriceBand = "u75" | "75-150" | "150-300" | "300p";
export type PeopleOption = "2" | "4" | "8";
export type Filters = {
  type?: Category;
  occasion?: string;
  city?: string;
  tier?: Tier;
  kind?: "experience" | "product";
  price?: PriceBand;
  people?: PeopleOption;
  q?: string;
};

// Price per person: what one guest's share of the experience costs (a piece to keep counts as one person)
export const PRICE_BANDS: { id: PriceBand; label: string; min: number; max: number }[] = [
  { id: "u75", label: "Under US$75", min: 0, max: 7500 },
  { id: "75-150", label: "US$75–150", min: 7500, max: 15000 },
  { id: "150-300", label: "US$150–300", min: 15000, max: 30000 },
  { id: "300p", label: "US$300+", min: 30000, max: Infinity },
];
export const PEOPLE_OPTIONS: { id: PeopleOption; label: string; n: number }[] = [
  { id: "2", label: "2 people", n: 2 },
  { id: "4", label: "4 people", n: 4 },
  { id: "8", label: "8 or more", n: 8 },
];

export function pricePerPerson(i: Pick<CatalogItem, "kind" | "price_cents" | "guests">) {
  return i.kind === "product" ? i.price_cents : Math.round(i.price_cents / Math.max(1, i.guests));
}

export function parseFilters(sp: Record<string, string | string[] | undefined>): Filters {
  const one = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);
  const q = one("q")?.trim().slice(0, 60);
  return {
    type: CATEGORIES.some((c) => c.id === one("type")) ? (one("type") as Category) : undefined,
    occasion: OCCASIONS.some((o) => o.id === one("occasion")) ? one("occasion") : undefined,
    city: CITIES.some((c) => c.id === one("city")) ? one("city") : undefined,
    tier: TIERS.includes(one("tier") as Tier) ? (one("tier") as Tier) : undefined,
    kind: one("kind") === "experience" || one("kind") === "product" ? (one("kind") as "experience" | "product") : undefined,
    price: PRICE_BANDS.some((b) => b.id === one("price")) ? (one("price") as PriceBand) : undefined,
    people: PEOPLE_OPTIONS.some((p) => p.id === one("people")) ? (one("people") as PeopleOption) : undefined,
    q: q || undefined,
  };
}

export function filterLink(current: Filters, change: Partial<Record<keyof Filters, string | undefined>>) {
  const next = { ...current, ...change } as Record<string, string | undefined>;
  const qs = new URLSearchParams(Object.entries(next).filter(([, v]) => v) as [string, string][]).toString();
  return qs ? `/gifts?${qs}` : "/gifts";
}

export function isFiltered(f: Filters) {
  return Object.values(f).some(Boolean);
}

// How many of the panel's filters are on (search text not counted): the N in "Filters (N)"
export function countFilters(f: Filters) {
  return [f.type || f.kind, f.occasion, f.city, f.tier, f.price, f.people].filter(Boolean).length;
}

type Matchable = Pick<CatalogItem, "kind" | "category" | "occasions" | "city" | "tier" | "price_cents" | "guests" | "min_guests" | "max_guests" | "title" | "description">;

export function matches(i: Matchable, f: Filters) {
  if (f.type && i.category !== f.type) return false;
  if (f.kind && i.kind !== f.kind) return false;
  if (f.tier && i.tier !== f.tier) return false;
  if (f.occasion && !(i.occasions ?? []).includes(f.occasion)) return false;
  if (f.city && !CITIES.find((c) => c.id === f.city)!.cities.includes(i.city)) return false;
  if (f.price) {
    const b = PRICE_BANDS.find((x) => x.id === f.price)!;
    const pp = pricePerPerson(i);
    if (pp < b.min || pp >= b.max) return false;
  }
  if (f.people) {
    // People only applies to experiences: can this many people go?
    const n = PEOPLE_OPTIONS.find((p) => p.id === f.people)!.n;
    if (i.kind !== "experience") return false;
    const max = i.max_guests ?? i.guests;
    if (n > max || (f.people !== "8" && n < i.min_guests)) return false;
  }
  if (f.q) {
    const words = f.q.toLowerCase().split(/\s+/).filter(Boolean);
    const hay = `${i.title} ${i.description} ${i.city} ${i.category ?? ""}`.toLowerCase();
    if (!words.every((w) => hay.includes(w))) return false;
  }
  return true;
}
