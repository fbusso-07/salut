import { formatUSD } from "@/lib/catalog";

export default function ProgressBar({ raised, goal, paidCount, people }: { raised: number; goal: number; paidCount: number; people: number }) {
  const pct = Math.min(100, Math.round((raised / goal) * 100));
  return (
    <div className="flex flex-col gap-2">
      <div className="h-2 rounded bg-[#EDE7DA]" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Money raised">
        <div className="h-2 rounded bg-forest transition-all" style={{ width: `${pct}%` }} />
      </div>
      <div className="flex justify-between text-sm text-muted">
        <span><b className="text-ink">{formatUSD(raised)}</b> of {formatUSD(goal)}</span>
        <span>{paidCount} of {people} in</span>
      </div>
    </div>
  );
}
