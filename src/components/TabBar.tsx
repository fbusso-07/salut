"use client";
/* eslint-disable @next/next/no-img-element */

import Link, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";

// Phone-only bottom tab bar (hidden from lg up), like the big travel and shopping apps.
// Must be rendered inside <Suspense> (usePathname). Hidden on the venue panel and the recipient's surprise page.

type Tab = { href: string; label: string; icon: ReactNode; match: (p: string) => boolean };

const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

const icons = {
  home: (
    <svg width="22" height="22" viewBox="0 0 24 24" {...stroke} aria-hidden="true">
      <path d="M3.5 10.5L12 4l8.5 6.5" />
      <path d="M5.5 9v10.5h13V9" />
      <path d="M10 19.5v-5h4v5" />
    </svg>
  ),
  explore: (
    <svg width="22" height="22" viewBox="0 0 24 24" {...stroke} aria-hidden="true">
      <circle cx="10.5" cy="10.5" r="6" />
      <path d="M15 15l5 5" />
    </svg>
  ),
  heart: (
    <svg width="22" height="22" viewBox="0 0 24 24" {...stroke} aria-hidden="true">
      <path d="M12 19.5s-7.5-4.4-7.5-10A4 4 0 0112 7a4 4 0 017.5 2.5c0 5.6-7.5 10-7.5 10z" />
    </svg>
  ),
  gift: (
    <svg width="22" height="22" viewBox="0 0 24 24" {...stroke} aria-hidden="true">
      <rect x="4" y="9" width="16" height="11" />
      <path d="M3 9h18M12 9v11" />
      <path d="M12 9c-1.5-3.5-5.5-4-5.5-1.5S10 9 12 9zM12 9c1.5-3.5 5.5-4 5.5-1.5S14 9 12 9z" />
    </svg>
  ),
  person: (
    <svg width="22" height="22" viewBox="0 0 24 24" {...stroke} aria-hidden="true">
      <circle cx="12" cy="8.5" r="3.75" />
      <path d="M4.5 20c1.2-3.6 4-5.5 7.5-5.5s6.3 1.9 7.5 5.5" />
    </svg>
  ),
};

export function hidesTabBar(pathname: string) {
  return pathname === "/venue" || pathname.startsWith("/venue/") || pathname.startsWith("/surprise") || /^\/g\/[^/]+\/?$/.test(pathname);
}

export default function TabBar({ avatar, initial }: { avatar?: string | null; initial?: string | null }) {
  const pathname = usePathname() ?? "/";
  // The tab you tap lights up at once, before the next page has loaded (only while still on this page).
  const [tapped, setTapped] = useState<{ href: string; from: string } | null>(null);
  const pendingHref = tapped && tapped.from === pathname ? tapped.href : null;
  if (hidesTabBar(pathname)) return null;

  const profileIcon = avatar ? (
    <img src={avatar} alt="" referrerPolicy="no-referrer" className="h-[24px] w-[24px] rounded-full border border-current object-cover" />
  ) : initial ? (
    <span className="flex h-[24px] w-[24px] items-center justify-center rounded-full border border-current font-serif text-[13px] leading-none">{initial}</span>
  ) : (
    icons.person
  );

  const tabs: Tab[] = [
    { href: "/", label: "Home", icon: icons.home, match: (p) => p === "/" },
    { href: "/gifts", label: "Explore", icon: icons.explore, match: (p) => p === "/gifts" || p.startsWith("/gifts/") },
    { href: "/account/wishlist", label: "Wishlist", icon: icons.heart, match: (p) => p.startsWith("/account/wishlist") },
    { href: "/account/gifts", label: "My gifts", icon: icons.gift, match: (p) => p.startsWith("/account/gifts") },
    {
      href: "/account",
      label: "Profile",
      icon: profileIcon,
      match: (p) => (p === "/account" || p.startsWith("/account/")) && !p.startsWith("/account/wishlist") && !p.startsWith("/account/gifts"),
    },
  ];

  return (
    <>
      {/* Spacer so the end of every page can scroll above the bar */}
      <div aria-hidden="true" className="h-[calc(64px+env(safe-area-inset-bottom))] shrink-0 lg:hidden" />
      <nav
        aria-label="Main"
        style={{ viewTransitionName: "salut-tabbar" }}
        className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-line bg-ivory/95 backdrop-blur-md lg:hidden"
      >
        <ul className="m-0 grid h-16 list-none grid-cols-5 p-0">
          {tabs.map((t) => {
            const active = pendingHref ? pendingHref === t.href : t.match(pathname);
            return (
              <li key={t.href} className="min-w-0">
                <Link
                  href={t.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setTapped({ href: t.href, from: pathname })}
                  className={`tab-press flex h-full flex-col items-center justify-center gap-1 no-underline transition-colors ${
                    active ? "text-forest" : "text-muted hover:text-ink"
                  }`}
                >
                  <span
                    className={`flex h-7 w-14 items-center justify-center rounded-full transition-[background-color,transform] duration-200 ${
                      active ? "bg-forest/12" : "bg-transparent"
                    }`}
                  >
                    {t.icon}
                  </span>
                  <span className={`truncate text-[10px] leading-none tracking-[0.04em] ${active ? "font-semibold text-ink" : "font-medium"}`}>{t.label}</span>
                  <TabPending />
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}

// A tiny gold dot under the tab while its page is still loading.
function TabPending() {
  const { pending } = useLinkStatus();
  return <span aria-hidden="true" className={`h-1 w-1 rounded-full bg-gold transition-opacity ${pending ? "animate-pulse opacity-100" : "opacity-0"}`} />;
}
