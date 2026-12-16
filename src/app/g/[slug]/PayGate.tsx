"use client";

import { useState, useSyncExternalStore } from "react";
import { formatUSD } from "@/lib/catalog";
import { OpenSheetOnMount } from "./PaySheet";

// Remembers on this phone that you already paid, so you don't pay twice by mistake.
// If someone else uses the same phone, they can still open the form.
type Paid = { name: string; amount_cents: number };
const key = (slug: string) => `salut-paid-${slug}`;

function readPaid(slug: string): string | null {
  try {
    return localStorage.getItem(key(slug));
  } catch {
    return null;
  }
}

export default function PayGate({ slug, justPaid, children }: { slug: string; justPaid: Paid | null; children: React.ReactNode }) {
  if (justPaid && typeof window !== "undefined") {
    try {
      localStorage.setItem(key(slug), JSON.stringify(justPaid));
    } catch {}
  }
  const raw = useSyncExternalStore(() => () => {}, () => readPaid(slug), () => null);
  const [showForm, setShowForm] = useState(false);
  const paid: Paid | null = justPaid ?? (raw ? (JSON.parse(raw) as Paid) : null);

  if (paid && !showForm) {
    return (
      <div className="flex flex-col items-center gap-4 border border-line bg-white px-6 py-8 text-center lg:border-0 lg:bg-transparent lg:p-0">
        <span aria-hidden="true" className="flex h-11 w-11 items-center justify-center rounded-full border border-forest text-forest">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
        </span>
        <div className="flex flex-col gap-1.5">
          <div className="label-caps text-gold">You&apos;re already in</div>
          <p className="m-0 text-[15px] leading-relaxed text-muted">
            You chipped in <b className="font-medium text-ink">{formatUSD(paid.amount_cents)}</b> as <b className="font-medium text-ink">{paid.name}</b> from this phone.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm(true)}
          className="min-h-11 cursor-pointer border-0 bg-transparent px-2 text-sm text-ink underline decoration-line underline-offset-[6px] hover:text-gold"
        >
          Someone else paying from this phone? Open the form
        </button>
      </div>
    );
  }
  // Reached via "Open the form": on a phone, open the sheet straight away
  return <OpenSheetOnMount value={showForm}>{children}</OpenSheetOnMount>;
}
