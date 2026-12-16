"use client";
/* eslint-disable @next/next/no-img-element */

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";

// Avatar (links to /account) plus a small chevron that opens a compact account menu
export default function AccountDropdown({ name, avatar, ownsVenue }: { name: string; avatar?: string; ownsVenue: boolean }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const item = "block px-5 py-3 text-sm text-ink no-underline hover:bg-sand";
  const initial = name.trim().charAt(0).toUpperCase() || "S";

  return (
    <div ref={rootRef} className="relative flex items-center gap-1">
      <Link href="/account" aria-label="My account" className="block rounded-full no-underline">
        {avatar ? (
          <img src={avatar} alt="" className="h-8 w-8 rounded-full border border-line object-cover" referrerPolicy="no-referrer" />
        ) : (
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-forest font-serif text-[16px] text-ivory">{initial}</span>
        )}
      </Link>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        aria-label="Account menu"
        onClick={() => setOpen((o) => !o)}
        className="flex h-8 w-6 cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-ink hover:text-gold"
      >
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className={open ? "rotate-180 transition-transform" : "transition-transform"}>
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div id={id} className="absolute top-full right-0 z-50 mt-3 w-[220px] border border-line bg-ivory py-2 shadow-[0_12px_32px_rgba(20,20,20,0.08)]">
          <div className="label-caps truncate border-b border-line px-5 pt-2 pb-3 text-muted">{name.split(" ")[0]}</div>
          <Link href="/account/gifts" onClick={() => setOpen(false)} className={item}>My gifts</Link>
          <Link href="/account/settings" onClick={() => setOpen(false)} className={item}>Settings</Link>
          {ownsVenue && <Link href="/venue" onClick={() => setOpen(false)} className={item}>Venue panel</Link>}
          <form action="/auth/signout" method="post" className="mt-1 border-t border-line pt-1">
            <button type="submit" className={`${item} w-full cursor-pointer border-0 bg-transparent text-left text-muted`}>Sign out</button>
          </form>
        </div>
      )}
    </div>
  );
}
