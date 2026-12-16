"use client";

import { useState, useSyncExternalStore } from "react";
import { flagContact } from "./actions";

// "Salut will send the surprise to s•••a@gmail.com. Is this right?"
// Friends who know the recipient can warn the organizer if the email looks wrong.
export default function ContactCheck({ slug, masked, name }: { slug: string; masked: string; name: string }) {
  const key = `salut-flag-${slug}`;
  const stored = useSyncExternalStore(() => () => {}, () => { try { return localStorage.getItem(key); } catch { return null; } }, () => null);
  const [done, setDone] = useState(false);
  const flagged = done || !!stored;

  async function flag() {
    setDone(true);
    try { localStorage.setItem(key, "1"); } catch {}
    await flagContact(slug);
  }

  return (
    <p className="m-0 border-t border-line pt-5 text-[13px] leading-relaxed text-muted">
      Salut will send the surprise straight to {name} at <b className="font-medium text-ink">{masked}</b>.{" "}
      {flagged ? (
        <span className="text-forest">Thanks, we told the organizer to check it.</span>
      ) : (
        <button type="button" onClick={flag} className="cursor-pointer border-0 bg-transparent p-0 text-[13px] text-ink underline decoration-line underline-offset-4 hover:text-gold">
          That&apos;s not {name}&apos;s email
        </button>
      )}
    </p>
  );
}
