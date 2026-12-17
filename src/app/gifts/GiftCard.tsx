import Link from "next/link";
import { ViewTransition } from "react";
import PhotoBox from "@/components/PhotoBox";
import TierBadge from "@/components/TierBadge";
import WishlistHeart from "@/components/social/WishlistHeart";
import type { ItemStat } from "@/lib/itemStats";
import { placeLabel, perPerson, suggestedFriends, formatUSD, type CatalogItem } from "@/lib/catalog";

export type HeartState = { signedIn: boolean; saved: Set<string> };

// Photo-first catalog card: photo that slowly zooms on hover, ♡ on the photo (like Airbnb), then tier, title, place and price.
// The heart sits next to the link (not inside it), so tapping it saves without opening the gift.
// <ViewTransition> (same name on the detail page) lets the photo grow into the detail page's photo when the card is opened.
export default function GiftCard({ item, eager = false, heart, compact = false, stat }: { item: CatalogItem; eager?: boolean; heart?: HeartState; compact?: boolean; stat?: ItemStat }) {
  return (
    <div className="group relative flex min-w-0 flex-col">
      <Link href={`/gifts/${item.slug}`} className="flex min-w-0 flex-col gap-4 text-ink no-underline focus-visible:outline-none">
        <ViewTransition name={`photo-${item.slug}`} share="morph" default="none">
        <div className="zoom-slow relative aspect-[4/5] overflow-hidden rounded-2xl bg-sand ring-forest ring-offset-4 ring-offset-ivory group-focus-visible:ring-2">
          <PhotoBox
            src={item.photo_url}
            label={item.title}
            loading={eager ? undefined : "lazy"}
            sizes={compact ? "(min-width: 1024px) 25vw, (min-width: 640px) 44vw, 72vw" : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"}
            className="absolute inset-0 h-full"
          />
          {stat?.mostGifted ? (
            <span className="label-caps absolute top-4 left-4 rounded-full bg-gold-light px-3 py-1.5 text-[10px] text-ink">Most gifted</span>
          ) : (
            <span className="label-caps absolute top-4 left-4 rounded-full bg-ivory/95 px-3 py-1.5 text-[10px] text-ink">
              {item.kind === "experience" ? "Experience" : "Gift to keep"}
            </span>
          )}
        </div>
        </ViewTransition>
        <div className="flex flex-col gap-1.5">
          <div className="text-[11px] font-semibold text-gold">
            <TierBadge tier={item.tier} withTagline={false} />
          </div>
          <h3 className={`m-0 font-serif leading-[1.1] font-medium transition-colors group-hover:text-forest ${compact ? "text-[22px]" : "text-[26px] md:text-[28px]"}`}>
            {item.title}
          </h3>
          <p className="m-0 text-[13px] text-muted">
            {placeLabel(item)}
            {stat && stat.reviews > 0 && stat.rating != null && (
              <>
                {" "}· <span className="text-ink" aria-label={`Rated ${stat.rating} out of 5 by ${stat.reviews} recipients`}>★ {stat.rating.toFixed(1)}</span> ({stat.reviews})
              </>
            )}
          </p>
          <p className="m-0 mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-[14px]">
            <span className="font-medium text-forest">{perPerson(item.price_cents)} each</span>
            <span aria-hidden="true" className="text-gold">·</span>
            <span className="text-muted">{formatUSD(item.price_cents)} split {suggestedFriends(item.price_cents)} ways</span>
          </p>
        </div>
      </Link>
      {heart && (
        <div className="absolute top-3 right-3">
          <WishlistHeart itemId={item.id} initialSaved={heart.saved.has(item.id)} signedIn={heart.signedIn} title={item.title} />
        </div>
      )}
    </div>
  );
}
