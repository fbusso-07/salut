"use client";

import { useRef } from "react";

// Airbnb-style row: cards slide sideways (finger on phones, arrow buttons on desktop), snapping card by card.
export default function GiftRow({ title, href, linkLabel = "See all", children }: { title: string; href?: string; linkLabel?: string; children: React.ReactNode }) {
  const track = useRef<HTMLDivElement>(null);
  const move = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: reduced ? "auto" : "smooth" });
  };
  const arrow = "hidden h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-line bg-white text-ink transition-colors hover:border-ink md:inline-flex";
  return (
    <section className="cv-auto flex flex-col gap-5 [contain-intrinsic-size:auto_520px]" aria-label={title}>
      <div className="flex items-end justify-between gap-4">
        <h2 className="m-0 font-serif text-[28px] leading-[1.1] font-medium md:text-[34px]">
          {href ? (
            <a href={href} className="text-ink no-underline hover:text-forest">
              {title} <span aria-hidden="true" className="text-gold">→</span>
            </a>
          ) : (
            title
          )}
        </h2>
        <div className="flex items-center gap-2">
          {href && (
            <a href={href} className="label-caps text-ink underline decoration-line underline-offset-[6px] hover:text-gold md:hidden">
              {linkLabel}
            </a>
          )}
          <button type="button" className={arrow} onClick={() => move(-1)} aria-label={`Scroll ${title} left`}>←</button>
          <button type="button" className={arrow} onClick={() => move(1)} aria-label={`Scroll ${title} right`}>→</button>
        </div>
      </div>
      <div
        ref={track}
        className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 pb-2 [scrollbar-width:none] md:mx-0 md:scroll-px-0 md:px-0 [&>*]:w-[72%] [&>*]:shrink-0 [&>*]:snap-start sm:[&>*]:w-[44%] lg:[&>*]:w-[calc((100%-48px)/4)]"
      >
        {children}
      </div>
    </section>
  );
}
