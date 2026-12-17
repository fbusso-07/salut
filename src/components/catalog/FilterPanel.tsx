"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { TierDots } from "@/components/TierBadge";
import { CATEGORIES, CITIES, OCCASIONS, TIERS, TIER_LABEL, type CatalogItem } from "@/lib/catalog";
import { PEOPLE_OPTIONS, PRICE_BANDS, countFilters, filterLink, matches, type Filters } from "@/lib/filters";

// Airbnb-style filter panel: every filter visible at once, a live "Show N gifts" button and "Clear all".
// Full screen on phones, a panel from the top on desktop. Nothing changes until "Show" is tapped.
// It uses the native <dialog>, so Esc closes it, focus stays inside and the page behind can't scroll.

type Key = keyof Filters;

export default function FilterPanel({ filters, items }: { filters: Filters; items: CatalogItem[] }) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState<Filters>(filters);
  const count = useMemo(() => items.filter((i) => matches(i, draft)).length, [items, draft]);
  const active = countFilters(filters);

  const open = () => {
    setDraft(filters);
    dialog.current?.showModal();
  };
  const close = () => dialog.current?.close();
  const toggle = (k: Key, v: string) => setDraft((d) => ({ ...d, [k]: d[k] === v ? undefined : v, ...(k === "type" ? { kind: undefined } : {}) }));
  const apply = () => {
    close();
    router.push(filterLink(draft, {}), { scroll: false });
  };
  const clear = () => setDraft({ q: filters.q });

  return (
    <>
      <button
        type="button"
        onClick={open}
        className={`inline-flex h-11 cursor-pointer items-center gap-2.5 rounded-full border px-5 text-[14px] font-medium transition-colors ${active ? "border-forest bg-forest text-ivory" : "border-ink bg-white text-ink hover:bg-sand"}`}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0" />
          <circle cx="16" cy="6" r="2" />
          <circle cx="10" cy="12" r="2" />
          <circle cx="18" cy="18" r="2" />
        </svg>
        Filters{active > 0 && ` (${active})`}
      </button>

      <dialog
        ref={dialog}
        aria-labelledby="filters-title"
        onClick={(e) => e.target === dialog.current && close()}
        className="m-0 h-dvh max-h-none w-full max-w-none bg-ivory p-0 text-ink backdrop:bg-ink/50 sm:mx-auto sm:mt-16 sm:h-auto sm:max-h-[calc(100dvh-96px)] sm:w-[min(760px,calc(100%-40px))] sm:rounded-3xl"
      >
        <div className="flex h-full flex-col sm:max-h-[calc(100dvh-96px)]">
          <div className="flex items-center justify-between border-b border-line px-5 py-3 md:px-8">
            <h2 id="filters-title" className="m-0 font-serif text-[26px] font-medium">Filters</h2>
            <button type="button" onClick={close} aria-label="Close filters" className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-[22px] hover:bg-sand">
              ×
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-2 md:px-8">
            <Group title="Where">
              {CITIES.map((c) => <Pill key={c.id} on={draft.city === c.id} onClick={() => toggle("city", c.id)}>{c.label}</Pill>)}
            </Group>
            <Group title="Type">
              {CATEGORIES.map((c) => <Pill key={c.id} on={draft.type === c.id} onClick={() => toggle("type", c.id)}>{c.label}</Pill>)}
            </Group>
            <Group title="Occasion">
              {OCCASIONS.map((o) => <Pill key={o.id} on={draft.occasion === o.id} onClick={() => toggle("occasion", o.id)}>{o.label}</Pill>)}
            </Group>
            <Group title="Price per person" hint="All-inclusive, for one guest (a piece to keep counts as one).">
              {PRICE_BANDS.map((b) => <Pill key={b.id} on={draft.price === b.id} onClick={() => toggle("price", b.id)}>{b.label}</Pill>)}
            </Group>
            <Group title="People going" hint="Experiences that work for this many people.">
              {PEOPLE_OPTIONS.map((p) => <Pill key={p.id} on={draft.people === p.id} onClick={() => toggle("people", p.id)}>{p.label}</Pill>)}
            </Group>
            <Group title="Level">
              {TIERS.map((t) => (
                <Pill key={t} on={draft.tier === t} onClick={() => toggle("tier", t)}>
                  <span className="inline-flex items-center gap-2.5">
                    {TIER_LABEL[t]}
                    <TierDots tier={t} className={draft.tier === t ? "text-gold-light" : "text-gold"} />
                  </span>
                </Pill>
              ))}
            </Group>
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-line bg-ivory px-5 py-4 md:px-8">
            <button type="button" onClick={clear} className="label-caps inline-flex min-h-11 cursor-pointer items-center text-ink underline decoration-line underline-offset-[6px] hover:text-gold">
              Clear all
            </button>
            <button type="button" onClick={apply} disabled={count === 0} className="btn-primary disabled:cursor-not-allowed disabled:opacity-50" aria-live="polite">
              {count === 0 ? "No gifts match" : `Show ${count} ${count === 1 ? "gift" : "gifts"}`}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}

function Group({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <fieldset className="m-0 flex flex-col gap-3 border-0 border-b border-line px-0 py-6 last:border-b-0">
      <legend className="float-left mb-3 w-full p-0">
        <span className="block text-[17px] font-medium">{title}</span>
        {hint && <span className="mt-1 block text-[13px] text-muted">{hint}</span>}
      </legend>
      <div className="flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

function Pill({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={`inline-flex h-11 cursor-pointer items-center rounded-full border px-5 text-[14px] transition-colors ${on ? "border-forest bg-forest text-ivory" : "border-line bg-white text-ink hover:border-ink"}`}
    >
      {children}
    </button>
  );
}

// The last 5 searches, kept only on this device (localStorage), shown as one-tap chips like Airbnb's "Recent searches".
const KEY = "salut:recent-searches";
const EVENT = "salut:recent-searches";
function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}
const read = () => localStorage.getItem(KEY) ?? "[]";

export function RecentSearches({ current }: { current?: string }) {
  const raw = useSyncExternalStore(subscribe, read, () => "[]");

  useEffect(() => {
    if (!current) return;
    let list: string[] = [];
    try { list = JSON.parse(localStorage.getItem(KEY) ?? "[]"); } catch {}
    const next = [current, ...list.filter((x) => x.toLowerCase() !== current.toLowerCase())].slice(0, 5);
    localStorage.setItem(KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(EVENT));
  }, [current]);

  let list: string[] = [];
  try { list = JSON.parse(raw); } catch {}
  const shown = list.filter((x) => x.toLowerCase() !== current?.toLowerCase()).slice(0, 4);
  if (shown.length === 0) return null;

  const forget = () => {
    localStorage.removeItem(KEY);
    window.dispatchEvent(new Event(EVENT));
  };

  return (
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <span className="label-caps text-[10px] text-muted">Recent</span>
      {shown.map((q) => (
        <Link key={q} href={`/gifts?q=${encodeURIComponent(q)}`} scroll={false} className="inline-flex h-9 items-center rounded-full bg-sand px-4 text-[13px] text-ink no-underline hover:bg-line">
          {q}
        </Link>
      ))}
      <button type="button" onClick={forget} className="label-caps inline-flex h-9 cursor-pointer items-center px-1 text-[10px] text-muted underline underline-offset-4 hover:text-ink">
        Clear
      </button>
    </div>
  );
}
