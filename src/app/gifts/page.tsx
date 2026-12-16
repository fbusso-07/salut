import Link from "next/link";
import { Suspense } from "react";
import Loading from "@/components/Loading";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { TierDots } from "@/components/TierBadge";
import GiftCard from "./GiftCard";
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
      <span className="label-caps w-20 shrink-0 text-muted">{label}</span>
      <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:overflow-visible md:px-0 md:pb-0">
        {children}
      </div>
    </div>
  );
}

export default function GiftsPage(props: PageProps<"/gifts">) {
  return (
    <div className="min-h-screen bg-ivory text-ink">
      <SiteHeader />
      <main>
        <header className="section-wrap pt-10 pb-10 md:pt-16 md:pb-14">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between md:gap-10">
            <div className="flex max-w-[720px] flex-col gap-5">
              <div className="label-caps text-gold">The collection</div>
              <h1 className="m-0 font-serif text-[44px] leading-[1.02] font-medium md:text-[72px]">Choose the gift</h1>
              <p className="m-0 max-w-[540px] text-[16px] leading-relaxed text-muted md:text-[17px]">
                Experiences with a real date and pieces to keep, from houses we trust. Every price is all-inclusive; the amount each
                assumes 10 friends chip in.
              </p>
            </div>
            <Link
              href="/quiz"
              className="label-caps inline-flex min-h-11 shrink-0 items-center self-start text-ink underline decoration-line underline-offset-[6px] hover:text-gold md:self-end"
            >
              Not sure? Ask the concierge
            </Link>
          </div>
        </header>

        {/* The live part (filters + items from the database) streams in as soon as it's ready */}
        <div className="section-wrap pb-20 md:pb-28">
          <Suspense fallback={<Loading variant="grid" label="Loading the collection" />}>
            <Catalog searchParams={props.searchParams} />
          </Suspense>
        </div>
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
  const filtered = Boolean(filters.country || filters.tier || filters.kind);

  const supabase = await createClient();
  let query = supabase.from("catalog_items").select(ITEM_SELECT).eq("active", true);
  if (filters.country) query = query.eq("country", filters.country);
  if (filters.tier) query = query.eq("tier", filters.tier);
  if (filters.kind) query = query.eq("kind", filters.kind);
  const { data, error } = await query.order("price_cents", { ascending: false });
  const items = (data ?? []) as unknown as CatalogItem[];

  return (
    <>
      <nav aria-label="Filter the collection" className="flex flex-col gap-5 border-y border-line py-6 md:py-7">
        <FilterRow label="What">
          <Chip href={filterLink(filters, { kind: undefined })} active={!filters.kind}>Everything</Chip>
          <Chip href={filterLink(filters, { kind: "experience" })} active={filters.kind === "experience"}>Experiences</Chip>
          <Chip href={filterLink(filters, { kind: "product" })} active={filters.kind === "product"}>Gifts to keep</Chip>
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
        <FilterRow label="Where">
          <Chip href={filterLink(filters, { country: undefined })} active={!filters.country}>All countries</Chip>
          {(["US", "AR"] as Country[]).map((c) => (
            <Chip key={c} href={filterLink(filters, { country: c })} active={filters.country === c}>{COUNTRY_LABEL[c]}</Chip>
          ))}
        </FilterRow>
      </nav>

      {!error && items.length > 0 && (
        <div className="flex items-center justify-between gap-4 pt-6 pb-8 md:pt-8 md:pb-10">
          <p className="label-caps m-0 text-muted" aria-live="polite">
            {items.length} {items.length === 1 ? "gift" : "gifts"}
          </p>
          {filtered && (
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
          text="No gift matches these filters today. New experiences arrive every month; try a wider search or let our concierge suggest one."
          action={{ href: "/gifts", label: "See the whole collection" }}
          secondary={{ href: "/quiz", label: "Ask the concierge" }}
        />
      )}

      {items.length > 0 && (
        <div className="grid grid-cols-1 gap-x-5 gap-y-14 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-16">
          {items.map((item, i) => (
            <GiftCard key={item.id} item={item} eager={i < 3} />
          ))}
        </div>
      )}
    </>
  );
}

function EmptyState({
  title,
  text,
  action,
  secondary,
}: {
  title: string;
  text: string;
  action: { href: string; label: string };
  secondary?: { href: string; label: string };
}) {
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
