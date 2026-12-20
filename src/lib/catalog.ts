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
  price_per_person_cents: number | null;
  min_guests: number;
  max_guests: number | null;
  photo_url: string | null;
  category: Category | null;
  occasions: string[];
  gallery: string[];
  venues: { name: string; verified: boolean } | null;
};

// Extra facts for the gift page (catalog_items.details). Every field is optional: a venue may fill only some.
export type GiftDetails = {
  duration?: string;
  area?: string;
  best_for?: string;
  dress?: string;
  made?: string;
  steps?: { title: string; text: string }[];
};

// The gift page reads a bit more than the lists: the details and the venue's own description and address.
export type DetailItem = Omit<CatalogItem, "venues"> & {
  venue_id: string | null;
  details: GiftDetails | null;
  venues: { name: string; verified: boolean; description: string | null; address: string | null; city: string | null } | null;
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
// How many friends we suggest for a gift: enough that each puts in about US$40, between 3 and 10 people.
// (A US$90 class "split 10 ways" at US$9 each looks odd; a US$1,600 balloon flight still says 10.)
// Where a gift is: experiences show their city; pieces to keep are shipped, so they show the country they ship to.
export function placeLabel(i: { kind: string; city: string; country: Country }) {
  return i.kind === "product" ? (i.country === "US" ? "Ships across the US" : "Ships across Argentina") : `${i.city}, ${COUNTRY_LABEL[i.country]}`;
}
export function suggestedFriends(cents: number) {
  return Math.min(10, Math.max(3, Math.round(cents / 4000)));
}
export function perPerson(cents: number, friends = suggestedFriends(cents)) {
  return formatUSD(Math.ceil(cents / friends / 100) * 100);
}

export const ITEM_SELECT = "id, slug, kind, tier, title, description, includes, city, country, price_cents, guests, price_per_person_cents, min_guests, max_guests, photo_url, category, occasions, gallery, venues(name, verified)";
export const DETAIL_SELECT = ITEM_SELECT.replace("venues(name, verified)", "venue_id, details, venues(name, verified, description, address, city)");

// How high each tier is (4 = highest) and a short phrase, so anyone can tell the order at a glance
export const TIER_LEVEL: Record<Tier, number> = { prestige: 4, grand_cru: 3, reserve: 2, brut: 1 };
export const TIER_TAGLINE: Record<Tier, string> = {
  prestige: "Our most exclusive",
  grand_cru: "Once in a lifetime",
  reserve: "A true treat",
  brut: "Classic luxury",
};

// Free "how many people" selector: base price for `guests` people, plus or minus the price per person.
export type Sizable = { kind: string; price_cents: number; guests: number; price_per_person_cents: number | null; min_guests: number; max_guests: number | null };
export function canChoosePeople(i: Sizable) {
  return i.kind === "experience" && !!i.price_per_person_cents && (i.max_guests ?? i.guests) > i.min_guests;
}
export function clampGuests(i: Sizable, n: number) {
  if (!canChoosePeople(i)) return i.guests;
  return Math.min(Math.max(Math.round(n), i.min_guests), i.max_guests ?? i.guests);
}
export function priceForGuests(i: Sizable, n: number) {
  const people = clampGuests(i, n);
  if (!i.price_per_person_cents || people === i.guests) return i.price_cents;
  return Math.max(500, i.price_cents + (people - i.guests) * i.price_per_person_cents);
}
export function peopleLabel(n: number) {
  return n === 1 ? "1 person" : `${n} people`;
}

// Browse by type, occasion and city (like Virgin Experience Gifts / Airbnb)
export type Category = "spa" | "dining" | "wine" | "sky" | "outdoors" | "classes" | "keep";
export const CATEGORIES: { id: Category; label: string }[] = [
  { id: "spa", label: "Spa" },
  { id: "dining", label: "Dining" },
  { id: "wine", label: "Wine" },
  { id: "sky", label: "In the sky" },
  { id: "outdoors", label: "Outdoors" },
  { id: "classes", label: "Classes" },
  { id: "keep", label: "To keep" },
];

export type Occasion = { id: string; label: string; title: string; text: string };
export const OCCASIONS: Occasion[] = [
  { id: "birthday", label: "Birthday", title: "Birthday gifts, given together", text: "The big birthday everyone chips in for: not a gift card, a real day out with a date and all your names on it." },
  { id: "wedding", label: "Wedding", title: "Wedding and engagement gifts", text: "Skip the registry blender. Give the couple a day they'll remember, from all of you." },
  { id: "anniversary", label: "Anniversary", title: "Anniversary gifts", text: "For parents, grandparents or friends: a celebration for two, from the whole family." },
  { id: "farewell", label: "Farewell", title: "Farewell and retirement gifts", text: "The office collection, made beautiful: one link, a real date, and a last toast together." },
  { id: "baby", label: "Baby shower", title: "Baby shower gifts", text: "A real rest for the parents-to-be, from all their friends." },
  { id: "thanks", label: "Thank you", title: "Thank-you gifts", text: "For the boss, the teacher, the coach: a thank-you they'll actually enjoy." },
  { id: "team", label: "For teams", title: "Gifts from the team", text: "Promotions, milestones and goodbyes: a real date they'll remember, paid together in one link." },
];

export type CityGroup = { id: string; label: string; cities: string[]; country: Country; text: string };
export const CITIES: CityGroup[] = [
  { id: "new-york", label: "New York", cities: ["New York", "Hudson Valley"], country: "US", text: "Omakase counters, jazz suppers, sunset sails on the Hudson and sunrise balloon flights." },
  { id: "buenos-aires", label: "Buenos Aires", cities: ["Buenos Aires", "Buenos Aires province"], country: "AR", text: "Private tango nights, asado with a master parrillero, closed-door dinners and a day on the Tigre Delta." },
  { id: "mendoza", label: "Mendoza", cities: ["Mendoza"], country: "AR", text: "Winery days, fire cooking among the vines and horseback rides into the Andes." },
];

// Guess the type of a new gift from its title, same rules as migration 0025 (the venue doesn't have to choose)
export function guessCategory(kind: "experience" | "product", title: string): Category {
  if (kind === "product") return "keep";
  if (/spa|massage/i.test(title)) return "spa";
  if (/balloon/i.test(title)) return "sky";
  if (/wine|malbec|winery/i.test(title)) return "wine";
  if (/class|atelier|lesson|workshop|make your own/i.test(title)) return "classes";
  if (/polo|horse/i.test(title)) return "outdoors";
  return "dining";
}

// Occasions each type is usually given for (same as migration 0025)
export const CATEGORY_OCCASIONS: Record<Category, string[]> = {
  spa: ["birthday", "anniversary", "baby", "thanks", "farewell"],
  dining: ["birthday", "anniversary", "wedding", "farewell", "thanks"],
  wine: ["birthday", "wedding", "farewell", "thanks", "team"],
  sky: ["birthday", "anniversary", "wedding"],
  outdoors: ["birthday", "wedding", "farewell", "team"],
  classes: ["birthday", "anniversary", "farewell", "thanks", "team"],
  keep: ["birthday", "wedding", "anniversary", "farewell", "thanks", "team"],
};
