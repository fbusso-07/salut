"use client";

import { useActionState } from "react";
import { changeGift, type ActionState } from "../actions";

export default function ChangeOption({ token, itemId, guests, label }: { token: string; itemId: string; guests: number; label: string }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(changeGift, {});
  return (
    <form action={action} className="flex flex-col gap-2 pt-1">
      <input type="hidden" name="token" value={token} />
      <input type="hidden" name="item" value={itemId} />
      <input type="hidden" name="guests" value={guests} />
      <button type="submit" disabled={pending} className="btn-primary w-full cursor-pointer border-0 disabled:cursor-default disabled:opacity-60">
        {pending ? "One moment…" : label}
      </button>
      {state.error && (
        <p className="m-0 border-l-2 border-red-800 bg-red-50 px-3 py-2 text-[14px] text-red-800" role="alert">
          {state.error}
        </p>
      )}
    </form>
  );
}
