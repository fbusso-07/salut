"use client";

import { useSyncExternalStore, type ReactNode } from "react";

function subscribe(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}
const scrolled = () => window.scrollY > 24;
const notScrolled = () => false;

// The sticky <header>. With `overlay` (Home only) it floats transparent over the hero with ivory text,
// and turns solid ivory with a hairline once the page scrolls. Otherwise it is always solid.
export default function HeaderShell({ overlay = false, children }: { overlay?: boolean; children: ReactNode }) {
  const isScrolled = useSyncExternalStore(subscribe, scrolled, notScrolled);
  const solid = !overlay || isScrolled;
  return (
    <header
      data-solid={solid ? "true" : "false"}
      className={`group/header sticky top-0 z-40 border-b transition-[background-color,border-color,color] duration-500 ease-out ${
        solid ? "border-line bg-ivory text-ink" : "border-transparent bg-transparent text-ivory"
      } ${overlay ? "-mb-16 md:-mb-[84px]" : ""}`}
    >
      {children}
    </header>
  );
}
