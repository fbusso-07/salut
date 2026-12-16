"use client";

import { useState } from "react";

// Two tabs (Wishlist / Moments). Both panels are rendered on the server; this only switches between them.
export default function ProfileTabs({ tabs }: { tabs: { id: string; label: string; count?: number; panel: React.ReactNode }[] }) {
  const [active, setActive] = useState(tabs[0]?.id);
  return (
    <div className="flex flex-col gap-6">
      <div role="tablist" aria-label="Profile" className="flex gap-8 border-b border-line">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`tab-${t.id}`}
            aria-selected={active === t.id}
            aria-controls={`panel-${t.id}`}
            onClick={() => setActive(t.id)}
            className={`-mb-px cursor-pointer border-0 border-b-2 bg-transparent px-0 py-3 text-sm ${active === t.id ? "border-forest text-ink" : "border-transparent text-muted hover:text-ink"}`}
          >
            {t.label}
            {t.count !== undefined && <span className="ml-1.5 text-muted">{t.count}</span>}
          </button>
        ))}
      </div>
      {tabs.map((t) => (
        <div key={t.id} role="tabpanel" id={`panel-${t.id}`} aria-labelledby={`tab-${t.id}`} hidden={active !== t.id}>
          {t.panel}
        </div>
      ))}
    </div>
  );
}
