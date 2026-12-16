"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";

type NavLink = { href: string; label: string };

// Phone-only menu button that opens a full-screen list of links.
// children = the account links (signed in or not), rendered on the server.
export default function MobileMenu({ links, children }: { links: NavLink[]; children?: ReactNode }) {
  const [open, setOpen] = useState(false);

  const id = useId();
  const openerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  function close() {
    setOpen(false);
    openerRef.current?.focus();
  }

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        openerRef.current?.focus();
      }
    };
    closeRef.current?.focus();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        ref={openerRef}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        aria-label="Open menu"
        onClick={() => setOpen(true)}
        className="-ml-2 flex h-10 w-10 cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-ink"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
          <path d="M3 7h18M3 12h18M3 17h18" />
        </svg>
      </button>

      {open && (
        <div id={id} role="dialog" aria-modal="true" aria-label="Menu" className="fixed inset-0 z-50 overflow-y-auto bg-ivory">
          <div className="grid h-16 grid-cols-[1fr_auto_1fr] items-center border-b border-line px-5 md:h-[84px] md:px-8">
            <button
              ref={closeRef}
              type="button"
              aria-label="Close menu"
              onClick={close}
              className="-ml-2 flex h-10 w-10 cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-ink"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                <path d="M5 5l14 14M19 5L5 19" />
              </svg>
            </button>
            <Link
              href="/"
              onClick={close}
              className="pl-[0.3em] font-serif text-[24px] leading-none font-semibold tracking-[0.3em] text-ink no-underline md:text-[32px]"
            >
              SALUT
            </Link>
            <span />
          </div>
          <nav
            className="flex flex-col px-5 pt-6 pb-12 md:px-8"
            // Close after tapping any link, including the server-rendered account links
            onClick={(e) => {
              if ((e.target as HTMLElement).closest("a")) setOpen(false);
            }}
          >
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={close}
                className="border-b border-line py-5 font-serif text-[30px] leading-none text-ink no-underline"
              >
                {l.label}
              </Link>
            ))}
            {children}
            <Link href="/how-it-works#guarantee" onClick={close} className="label-caps mt-10 text-muted no-underline">
              The Salut Guarantee
            </Link>
          </nav>
        </div>
      )}
    </div>
  );
}
