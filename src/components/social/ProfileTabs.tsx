"use client";

import { useState } from "react";

// Two tabs (Wishlist / Moments). Both panels are rendered on the server; this only switches between them.
export default function ProfileTabs({ tabs }: { tabs: { id: string; label: string; count?: number; panel: React.ReactNode }[] }) {
  const [active, setActive] = useState(tabs[0]?.id);
  return (
    <div className="flex flex-col gap-8">
      <div role="tablist" aria-label="Profile" className="flex gap-8 border-b border-line">
        {tabs.map((t) => {
          const on = active === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              id={`tab-${t.id}`}
              aria-selected={on}
              aria-controls={`panel-${t.id}`}
              onClick={() => setActive(t.id)}
              className={`-mb-px inline-flex min-h-[48px] cursor-pointer items-center gap-2 border-0 border-b-2 bg-transparent px-0 font-serif text-[22px] leading-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest md:text-[26px] ${
                on ? "border-forest text-ink" : "border-transparent text-muted hover:text-ink"
              }`}
            >
              {t.label}
              {t.count !== undefined && (
                <span className={`rounded-full px-2 py-0.5 font-sans text-[11px] font-medium tabular-nums ${on ? "bg-forest text-ivory" : "bg-sand text-muted"}`}>{t.count}</span>
              )}
            </button>
          );
        })}
      </div>
      {tabs.map((t) => (
        <div key={t.id} role="tabpanel" id={`panel-${t.id}`} aria-labelledby={`tab-${t.id}`} hidden={active !== t.id}>
          {t.panel}
        </div>
      ))}
    </div>
  );
}
