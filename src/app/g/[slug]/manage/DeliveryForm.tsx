"use client";

import { useActionState } from "react";
import { saveDelivery, type DeliveryState } from "./actions";

const inputCls = "rounded border border-line bg-white px-3 py-2 text-sm text-ink";

export default function DeliveryForm({ giftId, email, revealOn }: { giftId: string; email: string; revealOn: string }) {
  const [state, action, pending] = useActionState<DeliveryState, FormData>(saveDelivery, {});
  return (
    <form action={action} className="flex flex-wrap items-end gap-2">
      <input type="hidden" name="gift_id" value={giftId} />
      <label className="flex flex-col gap-1 text-xs">Their email<input name="recipient_email" type="email" required defaultValue={email} className={inputCls} /></label>
      <label className="flex flex-col gap-1 text-xs">Send it on (empty = now)<input name="reveal_on" type="date" defaultValue={revealOn} className={inputCls} /></label>
      <button type="submit" disabled={pending} className="cursor-pointer rounded-full border-0 bg-ivory px-5 py-2.5 text-sm text-forest disabled:opacity-60">{pending ? "Saving…" : "Let Salut email it"}</button>
      {state.error && <span className="w-full text-sm text-red-200">{state.error}</span>}
      {state.ok && <span className="w-full text-sm text-gold-light">{state.ok}</span>}
    </form>
  );
}
