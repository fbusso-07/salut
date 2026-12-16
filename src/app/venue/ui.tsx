import Link from "next/link";

// Shared look for the Venue panel: one input style, one small button style, KPI tiles, status pills.

export const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest";

export const inputCls =
  "w-full rounded-[4px] border border-line bg-white px-3.5 py-2.5 text-[15px] text-ink transition-colors focus:border-forest focus:ring-2 focus:ring-forest/15 focus:outline-none";

export const fieldLabel = "flex flex-col gap-1.5 text-[13px] font-medium text-ink";

export const btnSmall = `inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full border-0 bg-forest px-5 text-[14px] font-medium text-ivory transition-colors hover:bg-ink disabled:cursor-wait disabled:opacity-60 ${focusRing}`;

export const btnSmallOutline = `inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full border border-line bg-white px-5 text-[14px] text-ink transition-colors hover:border-ink disabled:cursor-wait disabled:opacity-60 ${focusRing}`;

// Eyebrow + serif title + muted line at the top of each tab
export function PanelHeading({ eyebrow, title, text, children }: { eyebrow: string; title: string; text?: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex max-w-[640px] flex-col gap-2.5">
        <div className="label-caps text-gold">{eyebrow}</div>
        <h2 className="m-0 font-serif text-[30px] leading-[1.05] font-medium md:text-[40px]">{title}</h2>
        {text && <p className="m-0 text-[15px] leading-relaxed text-muted">{text}</p>}
      </div>
      {children}
    </div>
  );
}

export function Kpi({ label, value, text, href }: { label: string; value: number; text: string; href: string }) {
  return (
    <Link
      href={href}
      className={`group flex min-w-0 flex-col gap-3 border border-line bg-white p-5 text-ink no-underline transition-colors hover:border-ink md:p-6 ${focusRing}`}
    >
      <span className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold tracking-[0.14em] text-muted uppercase">{label}</span>
        <span aria-hidden="true" className="text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-ink">→</span>
      </span>
      <span className="font-serif text-[44px] leading-none tabular-nums md:text-[52px]">{value}</span>
      <span className="text-[13px] text-muted">{text}</span>
    </Link>
  );
}

const PILL: Record<"redeemed" | "booked" | "waiting" | "live" | "paused", { label: string; cls: string }> = {
  redeemed: { label: "Used", cls: "bg-sand text-muted" },
  booked: { label: "Booked", cls: "bg-forest text-ivory" },
  waiting: { label: "No date yet", cls: "bg-gold-light/40 text-ink" },
  live: { label: "Live", cls: "bg-forest text-ivory" },
  paused: { label: "Paused", cls: "bg-sand text-muted" },
};

export function StatusPill({ kind }: { kind: keyof typeof PILL }) {
  const p = PILL[kind];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-[0.1em] whitespace-nowrap uppercase ${p.cls}`}>
      {p.label}
    </span>
  );
}

export function voucherKind(v: { status: string; booking_at: string | null }) {
  if (v.status === "redeemed") return "redeemed" as const;
  return v.booking_at ? ("booked" as const) : ("waiting" as const);
}

export function EmptyState({ title, text, children }: { title: string; text: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 border border-line bg-white px-6 py-14 text-center">
      <p className="m-0 font-serif text-[26px] leading-tight md:text-[30px]">{title}</p>
      <p className="m-0 max-w-[420px] text-[15px] leading-relaxed text-muted">{text}</p>
      {children}
    </div>
  );
}

export function PanelSkeleton({ label, rows = 3 }: { label: string; rows?: number }) {
  return (
    <div role="status" className="flex flex-col gap-3">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="h-[88px] animate-pulse border border-line bg-white" />
      ))}
      <span className="sr-only">{label}</span>
    </div>
  );
}
