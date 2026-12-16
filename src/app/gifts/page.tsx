import Link from "next/link";
import { Suspense } from "react";
import Loading from "@/components/Loading";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import ItemCard from "@/components/ItemCard";
import { TierDots } from "@/components/TierBadge";
import { createClient } from "@/lib/supabase/server";
import { COUNTRY_LABEL, ITEM_SELECT, TIERS, TIER_LABEL, type CatalogItem, type Country, type Tier } from "@/lib/catalog";

// Catalog page: every experience and premium gift, read live from the Supabase database.
// Filters travel in the link (?country=AR&tier=reserve&kind=experience) so a filtered view can be shared.

export const metadata = { title: "Gifts — Salut" };

type Filters = { country?: Country; tier?: Tier; kind?: "experience" | "product" };

function filterLink(current: Filters, change: Partial<Record<keyof Filters, string | undefined>>) {
  const next = { ...current, ...change } as Record<string, string | undefined>;
  const qs = new URLSearchParams(Object.entries(next).filter(([, v]) => v) as [string, string][]).toString();
  return qs ? `/gifts?${qs}` : "/gifts";
}

function Chip({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className={`rounded-full border px-4 py-2 text-sm no-underline ${
        active ? "border-forest bg-forest text-ivory" : "border-line bg-white text-ink hover:border-ink"
      }`}
    >
      {children}
    </Link>
  );
}

export default function GiftsPage(props: PageProps<"/gifts">) {
  return (
    <div className="min-h-screen bg-ivory text-ink">
      <SiteHeader />
      <main className="mx-auto w-full max-w-[1240px] px-8 pt-6 pb-20">
        <div className="text-xs font-semibold tracking-[0.24em] text-gold">THE COLLECTION</div>
        <h1 className="mt-3 mb-2 font-serif text-[44px] leading-[1.05] font-medium md:text-[56px]">Choose the gift</h1>
        <p className="m-0 max-w-[560px] leading-normal text-muted">
          Every price is all-inclusive. The amount per person assumes 10 friends chip in.{" "}
          <Link href="/quiz" className="text-forest">Not sure? Let our AI suggest 3 gifts →</Link>
        </p>
        {/* The live part (filters + items from the database) streams in as soon as it's ready */}
        <Suspense fallback={<Loading label="Loading the collection…" />}>
          <Catalog searchParams={props.searchParams} />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}

async function Catalog({ searchParams }: { searchParams: PageProps<"/gifts">["searchParams"] }) {
  const sp = await searchParams;
  const filters: Filters = {
    country: sp.country === "US" || sp.country === "AR" ? sp.country : undefined,
    tier: TIERS.includes(sp.tier as Tier) ? (sp.tier as Tier) : undefined,
    kind: sp.kind === "experience" || sp.kind === "product" ? sp.kind : undefined,
  };

  const supabase = await createClient();
  let query = supabase.from("catalog_items").select(ITEM_SELECT).eq("active", true);
  if (filters.country) query = query.eq("country", filters.country);
  if (filters.tier) query = query.eq("tier", filters.tier);
  if (filters.kind) query = query.eq("kind", filters.kind);
  const { data, error } = await query.order("price_cents", { ascending: false });
  const items = (data ?? []) as unknown as CatalogItem[];

  return (
    <>
        <div className="mt-8 flex flex-col gap-3">
          <div className="flex flex-wrap gap-2">
            <Chip href={filterLink(filters, { country: undefined })} active={!filters.country}>All countries</Chip>
            {(["US", "AR"] as Country[]).map((c) => (
              <Chip key={c} href={filterLink(filters, { country: c })} active={filters.country === c}>{COUNTRY_LABEL[c]}</Chip>
            ))}
            <span className="mx-2 w-px bg-line" aria-hidden="true" />
            <Chip href={filterLink(filters, { kind: undefined })} active={!filters.kind}>Everything</Chip>
            <Chip href={filterLink(filters, { kind: "experience" })} active={filters.kind === "experience"}>Experiences</Chip>
            <Chip href={filterLink(filters, { kind: "product" })} active={filters.kind === "product"}>Gifts to keep</Chip>
          </div>
          <div className="flex flex-wrap gap-2">
            <Chip href={filterLink(filters, { tier: undefined })} active={!filters.tier}>All levels</Chip>
            {TIERS.map((t) => (
              <Chip key={t} href={filterLink(filters, { tier: t })} active={filters.tier === t}>
                <span className="inline-flex items-center gap-2">{TIER_LABEL[t]} <TierDots tier={t} /></span>
              </Chip>
            ))}
          </div>
        </div>

        {error && <p className="mt-10 text-red-800">We couldn&apos;t load the collection. Please try again.</p>}
        {!error && items.length === 0 && <p className="mt-10 text-muted">Nothing here yet with these filters.</p>}

        <div className="mt-10 grid grid-cols-[repeat(auto-fill,minmax(270px,1fr))] gap-5">
          {items.map((item) => (
            <ItemCard key={item.id} item={item} />
          ))}
        </div>
    </>
  );
}
