// Shared types and helpers for the catalog ("Regalos del catálogo")

export type Tier = "brut" | "reserve" | "grand_cru" | "prestige";
export type Country = "US" | "AR";

export type CatalogItem = {
  id: string;
  slug: string;
  kind: "experience" | "product";
  tier: Tier;
  title: string;
  description: string;
  includes: string[];
  city: string;
  country: Country;
  price_cents: number;
  guests: number;
  photo_url: string | null;
  venues: { name: string; verified: boolean } | null;
};

// Order shown on screen: from most to least exclusive (design test winner)
export const TIERS: Tier[] = ["prestige", "grand_cru", "reserve", "brut"];

export const TIER_LABEL: Record<Tier, string> = {
  prestige: "Prestige",
  grand_cru: "Grand Cru",
  reserve: "Réserve",
  brut: "Brut",
};

export const COUNTRY_LABEL: Record<Country, string> = { US: "United States", AR: "Argentina" };

export function formatUSD(cents: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100).replace("$", "US$");
}

// "US$24 each for 10 friends": the number that makes luxury feel accessible
export function perPerson(cents: number, friends = 10) {
  return formatUSD(Math.ceil(cents / friends / 100) * 100);
}

export const ITEM_SELECT = "id, slug, kind, tier, title, description, includes, city, country, price_cents, guests, photo_url, venues(name, verified)";

// How high each tier is (4 = highest) and a short phrase, so anyone can tell the order at a glance
export const TIER_LEVEL: Record<Tier, number> = { prestige: 4, grand_cru: 3, reserve: 2, brut: 1 };
export const TIER_TAGLINE: Record<Tier, string> = {
  prestige: "Our most exclusive",
  grand_cru: "Once in a lifetime",
  reserve: "A true treat",
  brut: "Classic luxury",
};
