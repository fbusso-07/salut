"use client";

import { useEffect, useState } from "react";
import { formatUSD } from "@/lib/catalog";

// Progress bar (gift page, organizer panel, My gifts): fills from 0 to the current % (ease-out, 1.2s) while the amount counts up.
// With ?paid=<id> (just-paid confirmation) the gold shimmer plays once when the fill ends.
// Reduced motion or no JavaScript: CSS shows the final values straight away (no flash, no animation).
const DURATION = 1200;
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

export default function AnimatedProgress({
  raised,
  goal,
  paidCount,
  people,
  celebrate = false,
}: {
  raised: number;
  goal: number;
  paidCount: number;
  people: number;
  celebrate?: boolean;
}) {
  const pct = goal > 0 ? Math.min(100, Math.round((raised / goal) * 100)) : 0;
  const [progress, setProgress] = useState(0); // 0..1 of the animation
  const done = progress >= 1;

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return; // CSS already shows the final values
    let frame = 0;
    let start: number | null = null;
    const tick = (now: number) => {
      if (start === null) start = now;
      const t = Math.min(1, (now - start) / DURATION);
      setProgress(t);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [raised, goal]);

  const eased = easeOut(progress);
  const style = { "--p": `${pct * eased}%`, "--final": `${pct}%` } as React.CSSProperties;
  // Final-value fallback for reduced motion and for no-JS (before/without hydration)
  const staticCls = "[@media(scripting:none)]:w-(--final) motion-reduce:w-(--final)";

  return (
    <div className="flex flex-col gap-2">
      <div
        className={`h-2 rounded bg-[#EDE7DA] ${celebrate && done ? "shimmer" : ""}`}
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Money raised"
      >
        <div className={`h-2 w-(--p) rounded bg-forest ${staticCls}`} style={style} />
      </div>
      <div className="flex justify-between text-sm text-muted">
        <span>
          <span className="sr-only">{formatUSD(raised)} of {formatUSD(goal)}</span>
          <span aria-hidden="true">
            <b className="text-ink tabular-nums">
              <span className="motion-reduce:hidden [@media(scripting:none)]:hidden">{formatUSD(done ? raised : Math.round((raised * eased) / 100) * 100)}</span>
              <span className="hidden motion-reduce:inline [@media(scripting:none)]:inline">{formatUSD(raised)}</span>
            </b>{" "}
            of {formatUSD(goal)}
          </span>
        </span>
        <span>{paidCount} of {people} in</span>
      </div>
    </div>
  );
}
