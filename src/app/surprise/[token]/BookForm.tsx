"use client";

import { useActionState } from "react";
import { bookDate, type ActionState } from "./actions";

// Date and time are the venue's local time (stored as wall time on the server).
export default function BookForm({ token, current }: { token: string; current: string | null }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(bookDate, {});
  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="token" value={token} />
      <label className="flex flex-col gap-2">
        <span className="text-[15px] font-medium">{current ? "Choose a new date and time" : "Date and time"}</span>
        <input
          type="datetime-local"
          name="when"
          required
          aria-describedby="book-hint"
          className="min-h-[52px] w-full rounded-[4px] border border-line bg-ivory px-4 py-3 text-base text-ink focus:border-forest focus:outline-2 focus:outline-offset-2 focus:outline-forest"
        />
        <span id="book-hint" className="text-[13px] text-muted">
          Local time at the venue.
        </span>
      </label>
      <button type="submit" disabled={pending} className="btn-primary w-full cursor-pointer border-0 disabled:cursor-default disabled:opacity-60 sm:w-fit">
        {pending ? "Booking…" : current ? "Change my date" : "Book my date"}
      </button>
      {state.error && (
        <p className="m-0 border-l-2 border-red-800 bg-red-50 px-4 py-3 text-[14px] text-red-800" role="alert">
          {state.error}
        </p>
      )}
      {state.ok && (
        <p className="m-0 border-l-2 border-forest bg-[color-mix(in_srgb,var(--color-forest)_6%,transparent)] px-4 py-3 text-[14px] text-forest" role="status">
          {state.ok}
        </p>
      )}
    </form>
  );
}
