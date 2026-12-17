import Link from "next/link";
import { TierDots } from "@/components/TierBadge";
import GiftRow from "@/components/catalog/GiftRow";
import GiftCard, { type HeartState } from "./GiftCard";
import { createClient } from "@/lib/supabase/server";
import { getItemStats } from "@/lib/itemStats";
import { CATEGORIES, CITIES, ITEM_SELECT, OCCASIONS, TIERS, TIER_LABEL, type CatalogItem, type Category, type Tier } from "@/lib/catalog";

// The live catalog: filter chips + cards, read from Supabase. Used by /gifts and the occasion / city pages.
// Every filter travels in the link (?occasion=wedding&city=new-york&type=spa&tier=reserve&q=wine) so any view can be shared.

export type Filters = { type?: Category; occasion?: string; city?: string; tier?: Tier; kind?: "experience" | "product"; q?: string };

export function parseFilters(sp: Record<string, string | string[] | undefined>): Filters {
  const one = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);
  const q = one("q")?.trim().slice(0, 60);
  return {
    type: CATEGORIES.some((c) => c.id === one("type")) ? (one("type") as Category) : undefined,
    occasion: OCCASIONS.some((o) => o.id === one("occasion")) ? one("occasion") : undefined,
    city: CITIES.some((c) => c.id === one("city")) ? one("city") : undefined,
    tier: TIERS.includes(one("tier") as Tier) ? (one("tier") as Tier) : undefined,
    kind: one("kind") === "experience" || one("kind") === "product" ? (one("kind") as "experience" | "product") : undefined,
    q: q || undefined,
  };
}

export function filterLink(current: Filters, change: Partial<Record<keyof Filters, string | undefined>>) {
  const next = { ...current, ...change } as Record<string, string | undefined>;
  const qs = new URLSearchParams(Object.entries(next).filter(([, v]) => v) as [string, string][]).toString();
  return qs ? `/gifts?${qs}` : "/gifts";
}

function Chip({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      scroll={false}
      aria-current={active ? "true" : undefined}
      className={`inline-flex h-11 shrink-0 items-center rounded-full border px-5 text-[13px] tracking-[0.02em] whitespace-nowrap no-underline transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest ${
        active ? "border-forest bg-forest text-ivory" : "border-line bg-transparent text-ink hover:border-ink"
      }`}
    >
      {children}
    </Link>
  );
}

// One labelled row of chips. On phones the row scrolls sideways inside itself (never the page).
function FilterRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-center md:gap-6">
      <span className="label-caps w-24 shrink-0 text-muted">{label}</span>
      <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:overflow-visible md:px-0 md:pb-0">
        {children}
      </div>
    </div>
  );
}

// Who is signed in and which gifts they already saved, for the ♡ on every card (one query per page)
async function getHearts(): Promise<HeartState> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { signedIn: false, saved: new Set() };
  const { data } = await supabase.from("wishlist_items").select("item_id").eq("profile_id", user.id);
  return { signedIn: true, saved: new Set((data ?? []).map((r) => r.item_id as string)) };
}

export default async function Catalog({ filters, showFilters = true }: { filters: Filters; showFilters?: boolean }) {
  const filtered = Boolean(filters.type || filters.occasion || filters.city || filters.tier || filters.kind || filters.q);

  const supabase = await createClient();
  let query = supabase.from("catalog_items").select(ITEM_SELECT).eq("active", true);
  if (filters.type) query = query.eq("category", filters.type);
  if (filters.kind) query = query.eq("kind", filters.kind);
  if (filters.tier) query = query.eq("tier", filters.tier);
  if (filters.occasion) query = query.contains("occasions", [filters.occasion]);
  if (filters.city) query = query.in("city", CITIES.find((c) => c.id === filters.city)!.cities);
  if (filters.q) {
    // Search words in the title, description or city (commas/parentheses removed so they can't break the filter)
    const term = filters.q.replace(/[,()%*]/g, " ").trim();
    if (term) query = query.or(`title.ilike.%${term}%,description.ilike.%${term}%,city.ilike.%${term}%`);
  }
  const [{ data, error }, hearts, stats] = await Promise.all([query.order("price_cents", { ascending: false }), getHearts(), getItemStats()]);
  const items = (data ?? []) as unknown as CatalogItem[];

  return (
    <>
      {showFilters && (
        <nav aria-label="Filter the collection" className="flex flex-col gap-5 border-y border-line py-6 md:py-7">
          <FilterRow label="Occasion">
            <Chip href={filterLink(filters, { occasion: undefined })} active={!filters.occasion}>Any</Chip>
            {OCCASIONS.map((o) => (
              <Chip key={o.id} href={filterLink(filters, { occasion: o.id })} active={filters.occasion === o.id}>{o.label}</Chip>
            ))}
          </FilterRow>
          <FilterRow label="Type">
            <Chip href={filterLink(filters, { type: undefined, kind: undefined })} active={!filters.type && !filters.kind}>Everything</Chip>
            {CATEGORIES.map((c) => (
              <Chip key={c.id} href={filterLink(filters, { type: c.id, kind: undefined })} active={filters.type === c.id}>{c.label}</Chip>
            ))}
          </FilterRow>
          {/* Fewer chips at first (Airbnb shows gifts fast): Where and Level fold away until needed */}
          <details open={Boolean(filters.city || filters.tier) || undefined} className="group/more flex flex-col gap-5 [&[open]>summary]:mb-5">
            <summary className="label-caps inline-flex min-h-11 cursor-pointer list-none items-center gap-2 text-ink [&::-webkit-details-marker]:hidden">
              <span className="group-open/more:hidden">More filters: city and level</span>
              <span className="hidden group-open/more:inline">Fewer filters</span>
              <span aria-hidden="true" className="text-gold transition-transform group-open/more:rotate-180">⌄</span>
            </summary>
            <div className="flex flex-col gap-5">
          <FilterRow label="Where">
            <Chip href={filterLink(filters, { city: undefined })} active={!filters.city}>Everywhere</Chip>
            {CITIES.map((c) => (
              <Chip key={c.id} href={filterLink(filters, { city: c.id })} active={filters.city === c.id}>{c.label}</Chip>
            ))}
          </FilterRow>
          <FilterRow label="Level">
            <Chip href={filterLink(filters, { tier: undefined })} active={!filters.tier}>All levels</Chip>
            {TIERS.map((t) => (
              <Chip key={t} href={filterLink(filters, { tier: t })} active={filters.tier === t}>
                <span className="inline-flex items-center gap-2.5">
                  {TIER_LABEL[t]}
                  <TierDots tier={t} className={filters.tier === t ? "text-gold-light" : "text-gold"} />
                </span>
              </Chip>
            ))}
          </FilterRow>
            </div>
          </details>
        </nav>
      )}

      {!error && items.length > 0 && (
        <div className="flex items-center justify-between gap-4 pt-6 pb-8 md:pt-8 md:pb-10">
          <h2 className="label-caps m-0 font-sans font-normal text-muted" aria-live="polite">
            {items.length} {items.length === 1 ? "gift" : "gifts"}
            {filters.q && <> for “{filters.q}”</>}
          </h2>
          {filtered && showFilters && (
            <Link href="/gifts" scroll={false} className="label-caps inline-flex min-h-11 items-center text-ink underline decoration-line underline-offset-[6px] hover:text-gold">
              Clear filters
            </Link>
          )}
        </div>
      )}

      {error && (
        <EmptyState
          title="The collection is taking a moment."
          text="We couldn't load the gifts just now. Please try again in a few seconds."
          action={{ href: filterLink(filters, {}), label: "Try again" }}
        />
      )}

      {!error && items.length === 0 && (
        <EmptyState
          title="Nothing here, yet."
          text="No gift matches this search today. New experiences arrive every month; try a wider search or let our concierge suggest one."
          action={{ href: "/gifts", label: "See the whole collection" }}
          secondary={{ href: "/quiz", label: "Ask the concierge" }}
        />
      )}

      {/* Unfiltered: Airbnb-style rows by city, then pieces to keep. Filtered: a simple grid. */}
      {!filtered && items.length > 0 ? (
        <div className="flex flex-col gap-14 md:gap-16">
          {CITIES.map((c) => {
            const row = items.filter((i) => i.kind === "experience" && c.cities.includes(i.city));
            if (row.length === 0) return null;
            return (
              <GiftRow key={c.id} title={`Experiences in ${c.label}`} href={`/cities/${c.id}`}>
                {row.map((item, i) => <GiftCard key={item.id} item={item} heart={hearts} stat={stats[item.id]} compact eager={c.id === "new-york" && i < 2} />)}
              </GiftRow>
            );
          })}
          <GiftRow title="Pieces to keep" href={filterLink({}, { type: "keep" })}>
            {items.filter((i) => i.kind === "product").map((item) => <GiftCard key={item.id} item={item} heart={hearts} stat={stats[item.id]} compact />)}
          </GiftRow>
        </div>
      ) : (
        items.length > 0 && (
          <div className="grid grid-cols-1 gap-x-5 gap-y-14 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-16">
            {items.map((item, i) => (
              <GiftCard key={item.id} item={item} eager={i < 3} heart={hearts} stat={stats[item.id]} />
            ))}
          </div>
        )
      )}
    </>
  );
}

function EmptyState({ title, text, action, secondary }: { title: string; text: string; action: { href: string; label: string }; secondary?: { href: string; label: string } }) {
  return (
    <div className="flex flex-col items-center gap-5 px-2 py-20 text-center md:py-28">
      <span aria-hidden="true" className="font-serif text-[40px] leading-none text-gold">S</span>
      <h2 className="m-0 max-w-[560px] font-serif text-[34px] leading-[1.1] font-medium md:text-[44px]">{title}</h2>
      <p className="m-0 max-w-[460px] text-[15px] leading-relaxed text-muted">{text}</p>
      <div className="mt-3 flex flex-col items-center gap-3 sm:flex-row">
        <Link href={action.href} className="btn-primary">{action.label}</Link>
        {secondary && <Link href={secondary.href} className="btn-outline">{secondary.label}</Link>}
      </div>
    </div>
  );
}
