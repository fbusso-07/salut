/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import PhotoBox from "@/components/PhotoBox";
import TierBadge from "@/components/TierBadge";
import { formatUSD, perPerson, suggestedFriends, type CatalogItem } from "@/lib/catalog";
import type { Level } from "@/lib/social";
import type { MomentView } from "@/lib/socialData";

// Small building blocks shared by My profile, the public profile and the Moments feed.

export function Avatar({ name, url, size = 96, className = "" }: { name: string; url: string | null; size?: number; className?: string }) {
  const initial = name.replace(/^@/, "").trim().charAt(0).toUpperCase() || "S";
  const style = { width: size, height: size };
  if (url) return <img src={url} alt={name} style={style} referrerPolicy="no-referrer" className={`shrink-0 rounded-full border-4 border-ivory object-cover ${className}`} />;
  return (
    <span style={{ ...style, fontSize: size * 0.42 }} aria-hidden="true" className={`flex shrink-0 items-center justify-center rounded-full border-4 border-ivory bg-forest font-serif text-gold-light ${className}`}>
      {initial}
    </span>
  );
}

// "HABITUÉ ●●○" in gold
export function LevelBadge({ level, className = "" }: { level: Level; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 rounded-full border border-gold px-3 py-1 text-xs font-semibold tracking-[0.2em] text-gold ${className}`}>
      {level.label.toUpperCase()}
      <span className="inline-flex gap-1" role="img" aria-label={`Level ${level.dots} of 3`}>
        {[1, 2, 3].map((i) => (
          <span key={i} className={`inline-block h-[7px] w-[7px] rounded-full border border-current ${i <= level.dots ? "bg-current" : "bg-transparent opacity-50"}`} />
        ))}
      </span>
    </span>
  );
}

// One wishlist row: photo, tier, title, price and "about US$X each for 10". `action` is the right-hand button.
export function WishlistRow({ item, action }: { item: CatalogItem; action?: React.ReactNode }) {
  return (
    <li className="flex gap-4 border-b border-line py-4 last:border-b-0">
      <Link href={`/gifts/${item.slug}`} className="zoom-slow block h-24 w-24 shrink-0 overflow-hidden md:h-28 md:w-32">
        <PhotoBox src={item.photo_url} label={item.title} className="h-full" loading="lazy" sizes="(min-width: 1024px) 33vw, 100vw" />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="text-[11px] font-semibold text-gold"><TierBadge tier={item.tier} withTagline={false} /></div>
        <Link href={`/gifts/${item.slug}`} className="font-serif text-[22px] leading-tight text-ink no-underline hover:underline">{item.title}</Link>
        <div className="text-sm text-muted">
          {formatUSD(item.price_cents)} · about {perPerson(item.price_cents)} each for {suggestedFriends(item.price_cents)}
        </div>
        {action && <div className="mt-1 flex flex-wrap items-center gap-3">{action}</div>}
      </div>
    </li>
  );
}

// Wishlist as a photo grid (My profile, My wishlist). `overlay` sits on the photo's top-right corner (e.g. a remove heart).
export function WishlistCard({ item, overlay }: { item: CatalogItem; overlay?: React.ReactNode }) {
  return (
    <li className="flex min-w-0 flex-col gap-3">
      <div className="relative">
        <Link
          href={`/gifts/${item.slug}`}
          tabIndex={-1}
          aria-hidden="true"
          className="zoom-slow relative block aspect-[4/5] bg-sand"
        >
          <PhotoBox src={item.photo_url} label={item.title} className="absolute inset-0 h-full" loading="lazy" sizes="(min-width: 1024px) 33vw, 100vw" />
        </Link>
        {overlay && <div className="absolute top-2.5 right-2.5">{overlay}</div>}
      </div>
      <div className="flex flex-col gap-1.5">
        <div className="text-[10px] font-semibold text-gold md:text-[11px]"><TierBadge tier={item.tier} withTagline={false} /></div>
        <Link
          href={`/gifts/${item.slug}`}
          className="font-serif text-[20px] leading-[1.1] text-ink no-underline hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest md:text-[24px]"
        >
          {item.title}
        </Link>
        <div className="text-[13px] text-muted">
          From {formatUSD(item.price_cents)} · <span className="font-medium text-forest">{perPerson(item.price_cents)} each</span> for {suggestedFriends(item.price_cents)}
        </div>
      </div>
    </li>
  );
}

const VISIBILITY_LABEL: Record<MomentView["visibility"], string> = { public: "Public", givers: "Only the friends who gifted it", private: "Just me" };

export function MomentCard({ m, showGive = true, showVisibility = false }: { m: MomentView; showGive?: boolean; showVisibility?: boolean }) {
  return (
    <figure className="reveal m-0 flex flex-col border border-line bg-white">
      <div className="zoom-slow aspect-[4/5] overflow-hidden bg-sand">
        <img src={m.photoUrl} alt={`${m.recipientName} enjoying ${m.itemTitle}`} loading="lazy" className="h-full w-full object-cover" />
      </div>
      <figcaption className="flex flex-1 flex-col gap-2 p-5">
        {m.caption && <blockquote className="m-0 font-serif text-[20px] leading-snug">“{m.caption}”</blockquote>}
        <div className="text-sm text-muted">
          <b className="font-medium text-ink">{m.recipientName}</b> · {m.itemTitle}
        </div>
        <div className="text-xs tracking-[0.06em] text-muted">
          Gifted by {m.giversText}
          {showVisibility && <> · {VISIBILITY_LABEL[m.visibility]}</>}
        </div>
        {showGive && m.itemSlug && (
          <Link href={`/start?item=${m.itemSlug}`} className="mt-auto w-fit pt-2 text-sm text-forest underline-offset-4 hover:underline">
            Give this to someone →
          </Link>
        )}
      </figcaption>
    </figure>
  );
}

export function MomentsGrid({ moments, cols = 3, showGive = true, showVisibility = false }: { moments: MomentView[]; cols?: 2 | 3 | 4; showGive?: boolean; showVisibility?: boolean }) {
  const grid = cols === 4 ? "sm:grid-cols-2 lg:grid-cols-4" : cols === 2 ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3";
  return (
    <div className={`grid grid-cols-1 gap-5 ${grid}`}>
      {moments.map((m) => <MomentCard key={m.id} m={m} showGive={showGive} showVisibility={showVisibility} />)}
    </div>
  );
}
