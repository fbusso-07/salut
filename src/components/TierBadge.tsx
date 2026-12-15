import { TIER_LABEL, TIER_LEVEL, TIER_TAGLINE, type Tier } from "@/lib/catalog";

// Gold dots: ●●●● = highest level, ●○○○ = entry level
export function TierDots({ tier, className = "" }: { tier: Tier; className?: string }) {
  const level = TIER_LEVEL[tier];
  return (
    <span className={`inline-flex gap-1 ${className}`} role="img" aria-label={`Level ${level} of 4`}>
      {[1, 2, 3, 4].map((i) => (
        <span
          key={i}
          className={`inline-block h-[7px] w-[7px] rounded-full border border-current ${i <= level ? "bg-current" : "bg-transparent opacity-50"}`}
        />
      ))}
    </span>
  );
}

// Tier name + dots + short phrase, e.g. "RÉSERVE ●●○○ · A true treat"
export default function TierBadge({ tier, withTagline = true, className = "" }: { tier: Tier; withTagline?: boolean; className?: string }) {
  return (
    <span className={`inline-flex flex-wrap items-center gap-x-2 gap-y-1 ${className}`}>
      <span className="tracking-[0.2em]">{TIER_LABEL[tier].toUpperCase()}</span>
      <TierDots tier={tier} />
      {withTagline && <span className="font-normal tracking-normal opacity-80">· {TIER_TAGLINE[tier]}</span>}
    </span>
  );
}
