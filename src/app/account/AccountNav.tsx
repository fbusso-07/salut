"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import SignInButton from "@/components/SignInButton";

export type NavItem = { href: string; label: string };

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest";
const noScrollbar = "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden";

// Highlights the current page.
// "sidebar" (My account): compact pill row on phones and tablets (the bottom tab bar does the rest),
// an elegant vertical list from lg up.
// "tabs" (Venue panel): an underlined tab row, scrollable on phones.
// An item is active on its own page and on pages below it, except the section root (exact match only).
export function NavLinks({ items, variant = "sidebar", root }: { items: NavItem[]; variant?: "sidebar" | "tabs"; root: string }) {
  const pathname = usePathname();
  const isActive = (href: string) => (href === root ? pathname === root : pathname === href || pathname.startsWith(`${href}/`));

  if (variant === "tabs") {
    return (
      <nav aria-label="Venue panel" className={`-mx-5 overflow-x-auto border-b border-line px-5 md:mx-0 md:px-0 ${noScrollbar}`}>
        <ul className="m-0 flex min-w-max list-none gap-7 p-0 md:gap-9">
          {items.map((it) => {
            const active = isActive(it.href);
            return (
              <li key={it.href}>
                <Link
                  href={it.href}
                  aria-current={active ? "page" : undefined}
                  className={`-mb-px flex min-h-[48px] items-center border-b-2 text-[14px] tracking-[0.01em] whitespace-nowrap no-underline transition-colors ${focusRing} ${
                    active ? "border-forest font-medium text-ink" : "border-transparent text-muted hover:border-line hover:text-ink"
                  }`}
                >
                  {it.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    );
  }

  return (
    <nav aria-label="My account">
      {/* Phone + tablet: one compact, scrollable row of pills */}
      <ul className={`-mx-5 my-0 flex list-none gap-2 overflow-x-auto px-5 pb-1 md:-mx-8 md:px-8 lg:hidden ${noScrollbar}`}>
        {items.map((it) => {
          const active = isActive(it.href);
          return (
            <li key={it.href} className="shrink-0">
              <Link
                href={it.href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex h-11 items-center rounded-full border px-5 text-[14px] whitespace-nowrap no-underline transition-colors ${focusRing} ${
                  active ? "border-ink bg-ink text-ivory" : "border-line bg-white text-ink hover:border-ink"
                }`}
              >
                {it.label}
              </Link>
            </li>
          );
        })}
      </ul>

      {/* Desktop: quiet vertical list */}
      <ul className="m-0 hidden list-none flex-col gap-1 p-0 lg:flex">
        {items.map((it) => {
          const active = isActive(it.href);
          return (
            <li key={it.href}>
              <Link
                href={it.href}
                aria-current={active ? "page" : undefined}
                className={`group flex min-h-[44px] items-center justify-between gap-3 rounded-full px-5 text-[15px] no-underline transition-colors ${focusRing} ${
                  active ? "bg-white text-ink shadow-[0_0_0_1px_var(--color-line)]" : "text-muted hover:bg-sand hover:text-ink"
                }`}
              >
                <span>{it.label}</span>
                <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${active ? "bg-gold" : "bg-transparent"}`} />
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

// Shown to signed-out visitors; brings them back to the page they were on.
export function SignInPrompt({ title, text }: { title: string; text: string }) {
  const pathname = usePathname();
  return (
    <div className="mx-auto flex max-w-[560px] flex-col items-center gap-6 border border-line bg-white px-6 py-14 text-center md:px-14 md:py-20">
      <div className="label-caps text-gold">Welcome to Salut</div>
      <h2 className="m-0 font-serif text-[34px] leading-[1.05] font-medium md:text-[44px]">{title}</h2>
      <p className="m-0 max-w-[400px] text-[15px] leading-relaxed text-muted">{text}</p>
      <SignInButton next={pathname || "/account"} label="Continue with Google" className={`btn-primary cursor-pointer border-0 ${focusRing}`} />
      <p className="m-0 text-[13px] text-muted">One tap, no new password to remember.</p>
    </div>
  );
}
