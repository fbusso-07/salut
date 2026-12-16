"use client";

import { useActionState } from "react";
import { remindMe, type FormState } from "./actions";

// "Remind me before their birthday": email only, no account. The email is never shown to anyone.
export default function RemindForm({ handle, name }: { handle: string; name: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(remindMe, {});
  if (state.ok) return <p className="m-0 rounded border border-forest bg-white px-4 py-3 text-sm text-forest" role="status">{state.ok}</p>;
  return (
    <form action={action} className="flex flex-col gap-2">
      <input type="hidden" name="handle" value={handle} />
      {/* Honeypot: hidden from people, bots fill it */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>Website<input type="text" name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <label className="sr-only" htmlFor="remind-email">Your email</label>
        <input id="remind-email" type="email" name="email" required maxLength={254} placeholder="Your email" autoComplete="email" className="min-w-0 flex-1 rounded-full border border-line bg-white px-5 py-3 text-base text-ink focus:border-forest focus:outline-none" />
        <button type="submit" disabled={pending} className="cursor-pointer rounded-full border-0 bg-forest px-6 py-3 text-sm whitespace-nowrap text-ivory hover:bg-ink disabled:opacity-60">
          {pending ? "Saving…" : `Remind me before ${name}'s birthday`}
        </button>
      </div>
      <p className="m-0 text-xs text-muted">One email, two weeks before. No account needed, and {name} never sees your email.</p>
      {state.error && <p className="m-0 text-sm text-red-800" role="alert">{state.error}</p>}
    </form>
  );
}
