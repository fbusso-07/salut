"use client";

import { useEffect } from "react";

// Mounted once in the root layout. Adds `is-visible` to every `.reveal` element the first time
// it scrolls into view (the CSS in globals.css does the fade + rise). Watches for new `.reveal`
// elements too, since the layout stays mounted across navigations.
export default function RevealOnScroll() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const showAll = (root: ParentNode) =>
      root.querySelectorAll<HTMLElement>(".reveal:not(.is-visible)").forEach((el) => el.classList.add("is-visible"));

    if (reduced || typeof IntersectionObserver === "undefined") {
      showAll(document);
      const mo = new MutationObserver(() => showAll(document));
      mo.observe(document.body, { childList: true, subtree: true });
      return () => mo.disconnect();
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );

    const watch = (root: ParentNode) =>
      root.querySelectorAll<HTMLElement>(".reveal:not(.is-visible)").forEach((el) => io.observe(el));

    watch(document);
    const mo = new MutationObserver((records) => {
      for (const r of records) {
        r.addedNodes.forEach((node) => {
          if (!(node instanceof HTMLElement)) return;
          if (node.matches(".reveal:not(.is-visible)")) io.observe(node);
          watch(node);
        });
      }
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      mo.disconnect();
      io.disconnect();
    };
  }, []);

  return null;
}
