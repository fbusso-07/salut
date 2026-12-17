"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import PhotoBox from "@/components/PhotoBox";
import { formatUSD } from "@/lib/catalog";
import { readRecent, type RecentItem } from "@/lib/recent";

// "Recently viewed" row (Home and /gifts), like Airbnb or Amazon. Read from this browser only;
// hidden until there are at least 2 gifts, and never rendered on the server (no flash, no mismatch).
let cache: { raw: string | null; items: RecentItem[] } = { raw: null, items: [] };
function snapshot() {
  const raw = localStorage.getItem("salut:recent");
  if (raw !== cache.raw) cache = { raw, items: readRecent() };
  return cache.items;
}
const empty: RecentItem[] = [];
const subscribe = (cb: () => void) => {
  window.addEventListener("storage", cb);
  return () => window.removeEventListener("storage", cb);
};

export default function RecentlyViewed({ exclude, className = "" }: { exclude?: string; className?: string }) {
  const items = useSyncExternalStore(subscribe, snapshot, () => empty).filter((i) => i.slug !== exclude);
  if (items.length < 2) return null;
  return (
    <section aria-labelledby="recent-title" className={className}>
      <h2 id="recent-title" className="label-caps m-0 mb-4 font-sans font-normal text-muted">
        Recently viewed
      </h2>
      <ul className="m-0 flex list-none snap-x snap-mandatory gap-4 overflow-x-auto p-0 pb-2 [scrollbar-width:none]">
        {items.map((i) => (
          <li key={i.slug} className="w-[150px] shrink-0 snap-start md:w-[180px]">
            <Link href={`/gifts/${i.slug}`} className="group flex flex-col gap-2 text-ink no-underline">
              <div className="aspect-[4/3] overflow-hidden rounded-xl bg-sand">
                <PhotoBox src={i.photo} label={i.title} sizes="180px" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
              </div>
              <span className="line-clamp-1 text-[14px] font-medium">{i.title}</span>
              <span className="-mt-1.5 text-[12px] text-muted">{formatUSD(i.cents)} total</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
