"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

// Thin gold bar at the top while the next page loads, so a tap always shows that something is happening.
// Starts on any click on an internal link to another page; stops when the URL changes.
export default function NavProgress() {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const here = `${pathname}?${search}`;
  const [startedAt, setStartedAt] = useState<string | null>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname && url.search === location.search) return; // same page or #anchor
      setStartedAt(`${location.pathname}?${new URLSearchParams(location.search).toString()}`);
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  // The bar shows only while we are still on the page where the tap happened.
  const loading = startedAt === here;
  return <div aria-hidden="true" className={`nav-progress ${loading ? "is-loading" : ""}`} />;
}
