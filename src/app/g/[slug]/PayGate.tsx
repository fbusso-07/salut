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
      <div className="flex flex-col items-center gap-2 p-2 text-center">
        <div className="text-sm text-muted">
          You already chipped in <b className="text-ink">{formatUSD(paid.amount_cents)}</b> as <b className="text-ink">{paid.name}</b> from this phone.
        </div>
        <button type="button" onClick={() => setShowForm(true)} className="cursor-pointer border-0 bg-transparent p-0 text-sm text-muted underline">
          Someone else paying from this phone? Open the form
        </button>
      </div>
    );
  }
  // Reached via "Open the form": on a phone, open the sheet straight away
  return <OpenSheetOnMount value={showForm}>{children}</OpenSheetOnMount>;
}
