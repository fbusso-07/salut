"use client";

import { useActionState } from "react";
import { bookDate, type ActionState } from "./actions";

export default function BookForm({ token, current }: { token: string; current: string | null }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(bookDate, {});
  return (
    <form action={action} className="flex flex-wrap items-end gap-3">
      <input type="hidden" name="token" value={token} />
      <label className="flex flex-col gap-2 text-sm font-medium">
        {current ? "Change your date" : "Choose your date"}
        <input type="datetime-local" name="when" required className="rounded border border-line bg-white px-4 py-3 text-base" />
      </label>
      <button type="submit" disabled={pending} className="cursor-pointer rounded-full border-0 bg-forest px-6 py-3 text-ivory hover:bg-ink disabled:opacity-60">
        {pending ? "Booking…" : "Book it"}
      </button>
      {state.error && <p className="m-0 w-full text-red-800" role="alert">{state.error}</p>}
      {state.ok && <p className="m-0 w-full text-forest" role="status">{state.ok}</p>}
    </form>
  );
}
