"use client";

import Link from "next/link";
import { useState } from "react";
import { formatUSD, suggestedFriends } from "@/lib/catalog";
import { toast } from "@/lib/toast";

// Gift page price card: total, a "− 10 friends +" selector that shows what each friend puts in,
// the one primary action (keeps the chosen number on /start), a Share button for the group chat,
// and the phone's sticky bar with the same numbers.
const MIN = 2;
const MAX = 30;

function eachFor(cents: number, friends: number) {
  return formatUSD(Math.ceil(cents / friends / 100) * 100);
}

export default function PriceCard({
  slug,
  title,
  priceCents,
  forWhom,
}: {
  slug: string;
  title: string;
  priceCents: number;
  forWhom: string;
}) {
  const [friends, setFriends] = useState(() => suggestedFriends(priceCents));
  const each = eachFor(priceCents, friends);
  const startHref = `/start?item=${slug}&friends=${friends}`;

  async function share() {
    const url = `${window.location.origin}/gifts/${slug}`;
    const text = `What about this for the group gift? ${title}, about ${each} each with ${friends} of us.`;
    if (navigator.share) {
      try {
        await navigator.share({ title: `${title} — Salut`, text, url });
      } catch {
        /* closed the share sheet */
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(`${text} ${url}`);
      toast("Link copied. Paste it in the group chat.");
    } catch {
      window.open(`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`, "_blank", "noopener");
    }
  }

  const stepBtn =
    "flex h-10 w-10 items-center justify-center rounded-full border border-line bg-white text-[18px] text-ink transition-colors hover:border-ink disabled:cursor-not-allowed disabled:opacity-35";

  return (
    <div className="flex flex-col gap-6 border border-line bg-white p-6 md:p-7">
      <div className="flex flex-col gap-1.5">
        <span className="label-caps text-muted">All-inclusive</span>
        <span className="font-serif text-[40px] leading-none">{formatUSD(priceCents)}</span>
        <span className="text-[13px] text-muted">{forWhom}</span>
      </div>

      {/* Friends selector: the amount each updates as you tap */}
      <div className="flex items-center justify-between gap-4 rounded-2xl bg-ivory px-4 py-4">
        <div className="flex flex-col gap-1">
          <span className="label-caps text-[10px] text-muted" id={`friends-${slug}`}>Friends chipping in</span>
          <div className="flex items-center gap-3" role="group" aria-labelledby={`friends-${slug}`}>
            <button type="button" className={stepBtn} onClick={() => setFriends((n) => Math.max(MIN, n - 1))} disabled={friends <= MIN} aria-label="One friend less">
              −
            </button>
            <output className="min-w-8 text-center font-serif text-[26px] leading-none tabular-nums" aria-live="polite">
              {friends}
            </output>
            <button type="button" className={stepBtn} onClick={() => setFriends((n) => Math.min(MAX, n + 1))} disabled={friends >= MAX} aria-label="One friend more">
              +
            </button>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1 text-right">
          <span className="label-caps text-[10px] text-muted">Each</span>
          <span className="font-serif text-[32px] leading-none text-forest tabular-nums" aria-live="polite">
            {each}
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <Link href={startHref} className="btn-primary w-full">
          Start a group gift
        </Link>
        <button type="button" onClick={share} className="btn-outline w-full">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" className="mr-2">
            <path d="M12 15V3M7 8l5-5 5 5M5 13v6a2 2 0 002 2h10a2 2 0 002-2v-6" />
          </svg>
          Ask the group first
        </button>
      </div>
      <p className="m-0 -mt-2 text-center text-[13px] text-muted">Takes a minute. Only you need an account.</p>

      {/* Phone: price + the main action always in reach (like Airbnb's Reserve bar) */}
      <div
        data-pay-bar
        className="fixed inset-x-0 bottom-[calc(64px+env(safe-area-inset-bottom))] z-30 flex items-center justify-between gap-4 border-t border-line bg-ivory/95 px-5 py-3 backdrop-blur-md lg:hidden"
      >
        <div className="flex flex-col leading-tight">
          <span className="font-serif text-[22px] text-forest">
            {each} <span className="font-sans text-[12px] text-muted">each</span>
          </span>
          <span className="text-[12px] text-muted">
            with {friends} friends · {formatUSD(priceCents)} total
          </span>
        </div>
        <Link href={startHref} className="btn-primary shrink-0 px-6">
          Start a group gift
        </Link>
      </div>
    </div>
  );
}
