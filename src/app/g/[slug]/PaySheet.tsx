"use client";

import { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from "react";

// Phone (below lg): the pay-and-vote form lives in a bottom sheet opened from a sticky "Chip in" bar
// that sits above the tab bar. Desktop: the same single form instance renders inline (all sheet styles are max-lg only).

// PayGate sets this when someone taps "Open the form" after already paying, so the sheet opens right away.
export const OpenSheetOnMount = createContext(false);

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function PaySheet({ suggested, children }: { suggested: string; children: React.ReactNode }) {
  const autoOpen = useContext(OpenSheetOnMount);
  const [open, setOpen] = useState(false);
  const [drag, setDrag] = useState(0);
  const sheetRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dragStart = useRef<number | null>(null);
  const titleId = useId();

  const close = useCallback(() => {
    setOpen(false);
    setDrag(0);
    triggerRef.current?.focus();
  }, []);

  // Opened via PayGate's "Open the form" on a phone
  useEffect(() => {
    if (!autoOpen || !window.matchMedia("(max-width: 63.999rem)").matches) return;
    const id = requestAnimationFrame(() => setOpen(true));
    return () => cancelAnimationFrame(id);
  }, [autoOpen]);

  useEffect(() => {
    if (!open) return;
    const sheet = sheetRef.current;
    // Body scroll lock
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    // Focus the first control once visible
    const focusId = requestAnimationFrame(() => sheet?.querySelector<HTMLElement>(FOCUSABLE)?.focus());

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
        return;
      }
      if (e.key !== "Tab" || !sheet) return;
      const items = Array.from(sheet.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el.offsetParent !== null);
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === first || !sheet.contains(document.activeElement))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (document.activeElement === last || !sheet.contains(document.activeElement))) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);

    // Rotating/resizing to desktop width: drop the sheet, the form shows inline there
    const mq = window.matchMedia("(min-width: 64rem)");
    const onMq = () => mq.matches && close();
    mq.addEventListener("change", onMq);

    return () => {
      cancelAnimationFrame(focusId);
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onMq);
    };
  }, [open, close]);

  // Optional swipe-down on the handle/header
  const onPointerDown = (e: React.PointerEvent) => {
    dragStart.current = e.clientY;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (dragStart.current === null) return;
    setDrag(Math.max(0, e.clientY - dragStart.current));
  };
  const onPointerUp = () => {
    if (dragStart.current === null) return;
    dragStart.current = null;
    if (drag > 90) close();
    else setDrag(0);
  };

  return (
    <>
      {/* Phone: sticky bar above the tab bar (64px + safe area). data-pay-bar lets the page add bottom room for it (:has) */}
      <div data-pay-bar className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-ivory/95 px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] backdrop-blur-md lg:hidden">
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setOpen(true)}
          aria-haspopup="dialog"
          aria-expanded={open}
          className="btn-primary min-h-[52px] w-full cursor-pointer border-0 py-[14px] text-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
        >
          Chip in <span className="font-normal text-[color:color-mix(in_srgb,var(--color-ivory)_75%,transparent)]">· {suggested} suggested</span>
        </button>
      </div>

      {/* Phone backdrop */}
      <div
        aria-hidden="true"
        onClick={close}
        className={`fixed inset-0 z-50 bg-[color:color-mix(in_srgb,var(--color-ink)_45%,transparent)] transition-opacity duration-300 motion-reduce:transition-none lg:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      {/* One form instance: bottom sheet below lg, inline from lg up */}
      <div
        ref={sheetRef}
        role={open ? "dialog" : undefined}
        aria-modal={open ? true : undefined}
        aria-labelledby={open ? titleId : undefined}
        style={open && drag ? { translate: `0 ${drag}px`, transition: "none" } : undefined}
        className={`max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:z-50 max-lg:flex max-lg:max-h-[90dvh] max-lg:flex-col max-lg:rounded-t-2xl max-lg:bg-ivory max-lg:shadow-[0_-12px_40px_color-mix(in_srgb,var(--color-ink)_18%,transparent)] max-lg:transition-[translate,visibility] max-lg:duration-300 max-lg:ease-out motion-reduce:transition-none ${
          open ? "max-lg:visible max-lg:translate-y-0" : "max-lg:invisible max-lg:translate-y-full"
        }`}
      >
        <div
          className="flex touch-none items-center justify-between gap-3 border-b border-line px-5 pt-2.5 pb-4 lg:hidden"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <div className="flex flex-1 flex-col gap-2">
            <span aria-hidden="true" className="mx-auto block h-1 w-10 rounded-full bg-[#D6CDBB]" />
            <div className="flex flex-col gap-1">
              <span className="label-caps text-gold">Chip in</span>
              <h2 id={titleId} className="m-0 font-serif text-[28px] leading-tight font-medium">Your part of the gift</h2>
            </div>
          </div>
          <button
            type="button"
            onClick={close}
            onPointerDown={(e) => e.stopPropagation()}
            aria-label="Close"
            className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center self-end rounded-full border border-line bg-white text-xl leading-none text-ink hover:border-ink"
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>
        <div className="max-lg:overflow-y-auto max-lg:overscroll-contain max-lg:px-5 max-lg:pt-6 max-lg:pb-[calc(24px+env(safe-area-inset-bottom))]">
          {children}
          <p className="m-0 mt-4 text-center text-xs text-muted lg:hidden">Secure payment by Stripe · Salut Guarantee · Your amount is private</p>
        </div>
      </div>
    </>
  );
}
