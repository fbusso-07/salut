"use client";

import { useActionState } from "react";
import { changeGift, type ActionState } from "../actions";

export default function ChangeOption({ token, itemId, guests, label }: { token: string; itemId: string; guests: number; label: string }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(changeGift, {});
  return (
    <form action={action} className="flex flex-col gap-2">
      <input type="hidden" name="token" value={token} />
      <input type="hidden" name="item" value={itemId} />
      <input type="hidden" name="guests" value={guests} />
      <button type="submit" disabled={pending} className="cursor-pointer rounded-full border-0 bg-forest px-5 py-3 text-sm text-ivory hover:bg-ink disabled:opacity-60">
        {pending ? "One moment…" : label}
      </button>
      {state.error && <p className="m-0 text-sm text-red-800" role="alert">{state.error}</p>}
    </form>
  );
}
