import Link from "next/link";
import { type CatalogItem, TIER_LABEL, formatUSD, perPerson } from "@/lib/catalog";
import PhotoBox from "@/components/PhotoBox";

export default function ItemCard({ item }: { item: CatalogItem }) {
  return (
    <Link
      href={`/gifts/${item.slug}`}
      className="group flex flex-col border border-line bg-white text-ink no-underline transition-shadow hover:shadow-[0_12px_32px_rgba(20,20,20,0.08)]"
    >
      <PhotoBox src={item.photo_url} label={item.title} className="h-[200px]" />
      <div className="flex grow flex-col gap-2 p-5">
        <div className="flex justify-between text-xs font-semibold tracking-[0.2em] text-gold">
          <span>{TIER_LABEL[item.tier].toUpperCase()}</span>
          <span className="font-normal tracking-normal text-muted">{item.city}</span>
        </div>
        <div className="font-serif text-[26px] leading-[1.1] group-hover:text-forest">{item.title}</div>
        <div className="grow text-sm leading-normal text-muted">{item.description}</div>
        <div className="flex justify-between border-t border-line pt-3 text-sm">
          <span>{formatUSD(item.price_cents)}</span>
          <span className="font-semibold text-forest">{perPerson(item.price_cents)} each · 10 friends</span>
        </div>
      </div>
    </Link>
  );
}
