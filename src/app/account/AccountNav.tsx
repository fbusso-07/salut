"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import SignInButton from "@/components/SignInButton";

export type NavItem = { href: string; label: string };

// Highlights the current page. "sidebar": vertical list on desktop, scrollable tabs on phones.
// "tabs": a horizontal tab bar (scrollable on phones).
// An item is active on its own page and on pages below it, except the section root (exact match only).
export function NavLinks({ items, variant = "sidebar", root }: { items: NavItem[]; variant?: "sidebar" | "tabs"; root: string }) {
  const pathname = usePathname();
  const isActive = (href: string) => (href === root ? pathname === root : pathname === href || pathname.startsWith(`${href}/`));

  if (variant === "tabs") {
    return (
      <nav aria-label="Venue panel" className="-mx-6 overflow-x-auto border-b border-line px-6 md:mx-0 md:px-0">
        <ul className="m-0 flex min-w-max list-none gap-6 p-0 md:gap-8">
          {items.map((it) => {
            const active = isActive(it.href);
            return (
              <li key={it.href}>
                <Link
                  href={it.href}
                  aria-current={active ? "page" : undefined}
                  className={`-mb-px block border-b-2 py-3 text-sm whitespace-nowrap no-underline ${active ? "border-forest text-ink" : "border-transparent text-muted hover:text-ink"}`}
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
    <nav aria-label="My account" className="-mx-6 overflow-x-auto border-b border-line px-6 md:mx-0 md:overflow-visible md:border-b-0 md:px-0">
      <ul className="m-0 flex min-w-max list-none gap-6 p-0 md:min-w-0 md:flex-col md:gap-0 md:border-l md:border-line">
        {items.map((it) => {
          const active = isActive(it.href);
          return (
            <li key={it.href}>
              <Link
                href={it.href}
                aria-current={active ? "page" : undefined}
                className={`-mb-px block border-b-2 py-3 text-sm whitespace-nowrap no-underline md:mb-0 md:-ml-px md:border-b-0 md:border-l-2 md:py-2.5 md:pl-5 ${active ? "border-forest text-ink" : "border-transparent text-muted hover:text-ink"}`}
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

// Shown to signed-out visitors; brings them back to the page they were on.
export function SignInPrompt({ title, text }: { title: string; text: string }) {
  const pathname = usePathname();
  return (
    <div className="mx-auto flex max-w-[520px] flex-col items-center gap-5 border border-line bg-white px-6 py-14 text-center md:px-12">
      <div className="text-xs font-semibold tracking-[0.24em] text-gold">WELCOME TO SALUT</div>
      <h2 className="m-0 font-serif text-[32px] leading-tight font-medium md:text-[38px]">{title}</h2>
      <p className="m-0 max-w-[380px] leading-normal text-muted">{text}</p>
      <SignInButton
        next={pathname || "/account"}
        label="Continue with Google"
        className="cursor-pointer rounded-full border-0 bg-forest px-7 py-3 text-sm text-ivory hover:bg-ink"
      />
    </div>
  );
}
