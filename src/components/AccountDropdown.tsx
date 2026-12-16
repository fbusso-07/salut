"use client";
/* eslint-disable @next/next/no-img-element */

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import SignInButton from "@/components/SignInButton";

export type MenuUser = { name: string; avatar: string | null; ownsVenue: boolean };

export function MenuIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

export function PersonIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <circle cx="12" cy="8.5" r="3.75" />
      <path d="M4.5 20c1.2-3.6 4-5.5 7.5-5.5s6.3 1.9 7.5 5.5" />
    </svg>
  );
}

// Airbnb-style pill (☰ + avatar) that opens the account menu.
// Disclosure pattern: Escape closes and returns focus, click outside or tabbing away closes, arrows move between items.
export default function AccountDropdown({ user }: { user: MenuUser | null }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointer);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function items() {
    return Array.from(panelRef.current?.querySelectorAll<HTMLElement>("a, button") ?? []);
  }

  function onButtonKey(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      requestAnimationFrame(() => items()[0]?.focus());
    }
  }

  function onPanelKey(e: React.KeyboardEvent) {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp" && e.key !== "Home" && e.key !== "End") return;
    e.preventDefault();
    const list = items();
    const i = list.indexOf(document.activeElement as HTMLElement);
    const next =
      e.key === "Home" ? 0 : e.key === "End" ? list.length - 1 : e.key === "ArrowDown" ? (i + 1) % list.length : (i - 1 + list.length) % list.length;
    list[next]?.focus();
  }

  const close = () => setOpen(false);
  const item = "block w-full px-5 py-3 text-left text-[14px] text-ink no-underline transition-colors hover:bg-sand focus-visible:bg-sand focus-visible:outline-none";
  const initial = user ? user.name.trim().charAt(0).toUpperCase() || "S" : "";

  return (
    <div
      ref={rootRef}
      className="relative"
      onBlur={(e) => {
        if (open && !rootRef.current?.contains(e.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        aria-label={user ? `Account menu for ${user.name}` : "Account menu"}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={onButtonKey}
        className={`flex h-[42px] cursor-pointer items-center gap-3 rounded-full border bg-transparent py-1 pr-1 pl-3.5 text-current transition-[box-shadow,border-color] duration-300 hover:shadow-[0_4px_16px_rgba(20,20,20,0.12)] ${
          open ? "border-current shadow-[0_4px_16px_rgba(20,20,20,0.12)]" : "border-[color-mix(in_srgb,currentColor_30%,transparent)]"
        }`}
      >
        <MenuIcon />
        {user?.avatar ? (
          <img src={user.avatar} alt="" referrerPolicy="no-referrer" className="h-8 w-8 rounded-full object-cover" />
        ) : user ? (
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-forest font-serif text-[16px] leading-none text-ivory">{initial}</span>
        ) : (
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[color-mix(in_srgb,currentColor_10%,transparent)]">
            <PersonIcon />
          </span>
        )}
      </button>

      {open && (
        <div
          ref={panelRef}
          id={id}
          onKeyDown={onPanelKey}
          className="absolute top-full right-0 z-50 mt-3 w-[248px] overflow-hidden rounded-2xl border border-line bg-ivory py-2 text-ink shadow-[0_16px_40px_rgba(20,20,20,0.12)]"
        >
          {user ? (
            <>
              <div className="label-caps truncate px-5 pt-2 pb-3 text-muted">{user.name.split(" ")[0]}</div>
              <Link href="/account" onClick={close} className={`${item} font-medium`}>My profile</Link>
              <Link href="/account/gifts" onClick={close} className={item}>My gifts</Link>
              <Link href="/account/wishlist" onClick={close} className={item}>Wishlist</Link>
              <div role="separator" className="my-2 border-t border-line" />
              <Link href="/account/settings" onClick={close} className={item}>Settings</Link>
              {user.ownsVenue && (
                <Link href="/venue" onClick={close} className={item}>Venue panel</Link>
              )}
              <form action="/auth/signout" method="post">
                <button type="submit" className={`${item} cursor-pointer border-0 bg-transparent text-muted`}>Sign out</button>
              </form>
            </>
          ) : (
            <>
              <SignInButton label="Sign in" className={`${item} cursor-pointer border-0 bg-transparent font-medium`} />
              <div role="separator" className="my-2 border-t border-line" />
              <Link href="/venues" onClick={close} className={item}>For venues</Link>
              <Link href="/how-it-works" onClick={close} className={item}>How it works</Link>
            </>
          )}
        </div>
      )}
    </div>
  );
}
