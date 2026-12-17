import type { Level } from "@/lib/social";

// Salut member card: forest green with a gold edge, credit-card proportions (like a premium membership card).
export default function MemberCard({ name, level, memberNo, since }: { name: string; level: Level; memberNo: number; since: string | null }) {
  const sinceText = since ? new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(since)) : null;
  return (
    <div
      role="img"
      aria-label={`Salut member card: ${name}, ${level.label}, member number ${memberNo}${sinceText ? `, since ${sinceText}` : ""}`}
      className="relative aspect-[1.586] w-full max-w-[380px] overflow-hidden rounded-[20px] bg-forest p-6 text-ivory shadow-[0_18px_40px_-18px_rgba(20,20,20,0.55)] ring-1 ring-gold-light/40 md:p-7"
    >
      {/* soft gold light, top right */}
      <span aria-hidden="true" className="pointer-events-none absolute -top-24 -right-20 h-64 w-64 rounded-full bg-gold-light/15 blur-2xl" />
      <span aria-hidden="true" className="pointer-events-none absolute inset-x-6 bottom-[38%] h-px bg-gradient-to-r from-transparent via-gold-light/50 to-transparent" />
      <div aria-hidden="true" className="relative flex h-full flex-col justify-between">
        <div className="flex items-start justify-between">
          <span className="font-serif text-[22px] tracking-[0.34em]">SALUT</span>
          <span className="text-[10px] font-semibold tracking-[0.24em] text-gold-light uppercase">{level.label}</span>
        </div>
        <div className="flex flex-col gap-3">
          <span className="truncate font-serif text-[24px] leading-none md:text-[26px]">{name}</span>
          <div className="flex items-end justify-between text-[10px] tracking-[0.18em] text-ivory/70 uppercase">
            <span className="flex flex-col gap-1">
              Member no.
              <span className="font-mono text-[13px] tracking-[0.12em] text-ivory">{String(memberNo).padStart(4, "0")}</span>
            </span>
            {sinceText && (
              <span className="flex flex-col items-end gap-1">
                Since
                <span className="text-[13px] tracking-[0.08em] text-ivory normal-case">{sinceText}</span>
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
