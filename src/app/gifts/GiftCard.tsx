import Link from "next/link";
import PhotoBox from "@/components/PhotoBox";
import TierBadge from "@/components/TierBadge";
import { COUNTRY_LABEL, formatUSD, perPerson, type CatalogItem } from "@/lib/catalog";

// Photo-first catalog card: tall photo that slowly zooms on hover, then tier, title, place and price.
export default function GiftCard({ item, eager = false }: { item: CatalogItem; eager?: boolean }) {
  return (
    <Link
      href={`/gifts/${item.slug}`}
      className="group flex min-w-0 flex-col gap-5 text-ink no-underline focus-visible:outline-none"
    >
      <div className="zoom-slow relative aspect-[4/5] bg-sand ring-forest ring-offset-4 ring-offset-ivory group-focus-visible:ring-2">
        <PhotoBox src={item.photo_url} label={item.title} loading={eager ? undefined : "lazy"} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="absolute inset-0 h-full" />
        <span className="label-caps absolute top-4 left-4 bg-ivory px-3 py-1.5 text-[10px] text-ink">
          {item.kind === "experience" ? "Experience" : "Gift to keep"}
        </span>
      </div>
      <div className="flex flex-col gap-2">
        <div className="text-[11px] font-semibold text-gold">
          <TierBadge tier={item.tier} withTagline={false} />
        </div>
        <h2 className="m-0 font-serif text-[26px] leading-[1.1] font-medium transition-colors group-hover:text-forest md:text-[28px]">
          {item.title}
        </h2>
        <p className="m-0 text-[13px] text-muted">
          {item.city}, {COUNTRY_LABEL[item.country]}
        </p>
        <p className="m-0 mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-0.5 border-t border-line pt-3 text-[14px]">
          <span>From {formatUSD(item.price_cents)}</span>
          <span aria-hidden="true" className="text-gold">·</span>
          <span className="font-medium text-forest">{perPerson(item.price_cents)} each for 10 friends</span>
        </p>
      </div>
    </Link>
  );
}
