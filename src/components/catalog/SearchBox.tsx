"use client";

import { useId, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CATEGORIES, CITIES, OCCASIONS, placeLabel } from "@/lib/catalog";
import type { SearchEntry } from "@/lib/publicCatalog";

type Suggestion = { href: string; label: string; hint: string; photo?: string | null; group: "Gifts" | "Places" | "Occasions" | "Types" };

const fold = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

// Search the collection. Suggestions appear while you type (gifts, places, occasions, types), like Airbnb.
// Still a plain GET form underneath: Enter (or no JavaScript) opens /gifts?q=... with its own shareable link.
export default function SearchBox({ defaultValue = "", autoFocus = false, index = [] }: { defaultValue?: string; autoFocus?: boolean; index?: SearchEntry[] }) {
  const router = useRouter();
  const [q, setQ] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const listId = useId();
  const box = useRef<HTMLFormElement>(null);

  const suggestions = useMemo<Suggestion[]>(() => {
    const words = fold(q).split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    const hit = (hay: string) => words.every((w) => fold(hay).includes(w));
    const typeLabel = (id: string) => CATEGORIES.find((c) => c.id === id)?.label ?? "";
    const gifts = index
      .filter((i) => hit(`${i.title} ${i.city} ${typeLabel(i.category)}`))
      .slice(0, 5)
      .map((i) => ({ href: `/gifts/${i.slug}`, label: i.title, hint: placeLabel(i), photo: i.photo, group: "Gifts" as const }));
    const places = CITIES.filter((c) => hit(`${c.label} ${c.cities.join(" ")}`)).map((c) => ({ href: `/cities/${c.id}`, label: c.label, hint: "All gifts here", group: "Places" as const }));
    const occasions = OCCASIONS.filter((o) => hit(o.label)).map((o) => ({ href: `/occasions/${o.id}`, label: o.label, hint: "Gifts for this occasion", group: "Occasions" as const }));
    const types = CATEGORIES.filter((c) => hit(c.label)).map((c) => ({ href: `/gifts?type=${c.id}`, label: c.label, hint: "Browse this type", group: "Types" as const }));
    return [...places, ...occasions, ...types, ...gifts].slice(0, 8);
  }, [q, index]);

  const show = open && suggestions.length > 0;

  function go(s: Suggestion) {
    setOpen(false);
    router.push(s.href);
  }

  return (
    <form
      ref={box}
      action="/gifts"
      role="search"
      className="relative flex w-full max-w-[560px] items-center gap-2 rounded-full border border-line bg-white py-1.5 pr-1.5 pl-5 focus-within:border-forest"
      onSubmit={(e) => {
        if (show && active >= 0) { e.preventDefault(); go(suggestions[active]); }
      }}
      onBlur={(e) => { if (!box.current?.contains(e.relatedTarget as Node)) setOpen(false); }}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" className="shrink-0 text-muted">
        <circle cx="11" cy="11" r="7" />
        <path d="M20 20l-3.5-3.5" />
      </svg>
      <label htmlFor="gift-search" className="sr-only">Search gifts</label>
      <input
        id="gift-search"
        name="q"
        type="search"
        role="combobox"
        aria-expanded={show}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={show && active >= 0 ? `${listId}-${active}` : undefined}
        autoComplete="off"
        value={q}
        onChange={(e) => { setQ(e.target.value); setOpen(true); setActive(-1); }}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => {
          if (!show) return;
          if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => (a + 1) % suggestions.length); }
          else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => (a <= 0 ? suggestions.length - 1 : a - 1)); }
          else if (e.key === "Escape") { setOpen(false); }
        }}
        autoFocus={autoFocus}
        maxLength={60}
        placeholder="Spa, wine, balloon, Buenos Aires…"
        className="min-w-0 flex-1 bg-transparent py-2 text-[15px] outline-none placeholder:text-muted/80"
      />
      <button type="submit" className="rounded-full bg-forest px-5 py-2.5 text-[14px] font-medium text-ivory hover:bg-ink">Search</button>

      {show && (
        <ul id={listId} role="listbox" aria-label="Suggestions" className="absolute top-[calc(100%+8px)] right-0 left-0 z-30 m-0 list-none overflow-hidden rounded-[18px] border border-line bg-white p-2 shadow-[0_18px_40px_-18px_rgba(20,30,25,0.35)]">
          {suggestions.map((s, i) => (
            <li key={s.href} id={`${listId}-${i}`} role="option" aria-selected={i === active}>
              <button
                type="button"
                tabIndex={-1}
                onMouseDown={(e) => e.preventDefault()} // keep focus in the box (Safari), so the list stays open for the click
                onMouseEnter={() => setActive(i)}
                onClick={() => go(s)}
                className={`flex w-full cursor-pointer items-center gap-3 rounded-[12px] border-0 px-3 py-2.5 text-left ${i === active ? "bg-sand" : "bg-transparent"}`}
              >
                {s.photo ? (
                  // Small thumbnail through Next's image optimizer (same small file for every photo host)
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={`/_next/image?url=${encodeURIComponent(s.photo)}&w=96&q=75`} alt="" className="h-10 w-10 shrink-0 rounded-[8px] object-cover" />
                ) : (
                  <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] bg-sand font-serif text-[18px] text-gold">{s.label[0]}</span>
                )}
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-[15px] text-ink">{s.label}</span>
                  <span className="truncate text-[12px] text-muted">{s.group === "Gifts" ? s.hint : `${s.group.slice(0, -1)} · ${s.hint}`}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}
