"use client";

import { useActionState } from "react";
import { saveDelivery, type DeliveryState } from "./actions";

const inputCls = "rounded border border-line bg-white px-3 py-2 text-sm text-ink";

export default function DeliveryForm({ giftId, email, revealOn, light = false }: { giftId: string; email: string; revealOn: string; light?: boolean }) {
  const [state, action, pending] = useActionState<DeliveryState, FormData>(saveDelivery, {});
  return (
    <form action={action} className="flex flex-wrap items-end gap-2">
      <input type="hidden" name="gift_id" value={giftId} />
      <label className="flex flex-col gap-1 text-xs">Their email<input name="recipient_email" type="email" required defaultValue={email} className={inputCls} /></label>
      <label className="flex flex-col gap-1 text-xs">Type it again<input name="recipient_email_confirm" type="email" required defaultValue={email} onPaste={(e) => e.preventDefault()} className={inputCls} /></label>
      <label className="flex flex-col gap-1 text-xs">Send it on (empty = now)<input name="reveal_on" type="date" defaultValue={revealOn} className={inputCls} /></label>
      <button type="submit" disabled={pending} className={`cursor-pointer rounded-full border-0 px-5 py-2.5 text-sm disabled:opacity-60 ${light ? "bg-forest text-ivory" : "bg-ivory text-forest"}`}>{pending ? "Saving…" : "Save"}</button>
      {state.error && <span className={`w-full text-sm ${light ? "text-red-800" : "text-red-200"}`}>{state.error}</span>}
      {state.ok && <span className={`w-full text-sm ${light ? "text-forest" : "text-gold-light"}`}>{state.ok}</span>}
    </form>
  );
}
