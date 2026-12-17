"use client";

import { useState, ViewTransition } from "react";
import PhotoBox from "@/components/PhotoBox";

// Gift page gallery (like Airbnb): the big photo, and small ones underneath that swap into it.
// With only the main photo it looks exactly like before.
// transitionName matches the card photo, so the photo grows from the card into this spot.
export default function PhotoGallery({ photos, title, transitionName }: { photos: (string | null)[]; title: string; transitionName: string }) {
  const list = photos.filter((p): p is string => !!p);
  const [active, setActive] = useState(0);
  const main = list[active] ?? null;
  return (
    <div className="flex flex-col gap-3">
      <ViewTransition name={transitionName} share="morph" default="none">
      <div className="relative aspect-[4/3] bg-sand md:aspect-[3/2] lg:aspect-[4/5]">
        <PhotoBox key={main ?? "none"} src={main} label={list.length > 1 ? `${title}, photo ${active + 1} of ${list.length}` : title} className="absolute inset-0 h-full" priority={active === 0} sizes="(min-width: 1024px) 60vw, 100vw" />
      </div>
      </ViewTransition>
      {list.length > 1 && (
        <ul className="m-0 flex list-none gap-2 overflow-x-auto px-5 p-0 [scrollbar-width:none] md:px-0" aria-label="More photos">
          {list.map((p, i) => (
            <li key={p} className="shrink-0">
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Show photo ${i + 1}`}
                aria-current={i === active ? "true" : undefined}
                className={`relative block h-16 w-20 cursor-pointer overflow-hidden rounded-lg bg-sand ring-offset-2 ring-offset-ivory md:h-20 md:w-24 ${i === active ? "ring-2 ring-forest" : "opacity-80 hover:opacity-100"}`}
              >
                <PhotoBox src={p} label="" className="absolute inset-0 h-full" loading="lazy" sizes="96px" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
