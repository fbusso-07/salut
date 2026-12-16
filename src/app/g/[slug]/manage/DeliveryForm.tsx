"use client";

import { useActionState } from "react";
import { saveDelivery, type DeliveryState } from "./actions";

const inputCls =
  "w-full min-h-12 rounded-[3px] border border-line bg-white px-4 py-3 text-base text-ink transition-colors focus:border-forest focus:outline-none focus-visible:ring-2 focus-visible:ring-forest/20";
const labelCls = "flex min-w-0 flex-col gap-2 text-sm font-medium text-ink";

// `light` = on a light card (default look). Without it, the form sits on a forest panel.
export default function DeliveryForm({ giftId, email, revealOn, light = false }: { giftId: string; email: string; revealOn: string; light?: boolean }) {
  const [state, action, pending] = useActionState<DeliveryState, FormData>(saveDelivery, {});
  return (
    <form action={action} className={`flex flex-col gap-4 ${light ? "" : "text-ivory"}`}>
      <input type="hidden" name="gift_id" value={giftId} />
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={`${labelCls} ${light ? "" : "text-ivory"}`}>
          Their email
          <input name="recipient_email" type="email" required autoComplete="off" defaultValue={email} className={inputCls} />
        </label>
        <label className={`${labelCls} ${light ? "" : "text-ivory"}`}>
          Type it again
          <input name="recipient_email_confirm" type="email" required autoComplete="off" defaultValue={email} onPaste={(e) => e.preventDefault()} className={inputCls} />
        </label>
        <label className={`${labelCls} sm:col-span-2 ${light ? "" : "text-ivory"}`}>
          <span>
            Send it on <span className={`font-normal ${light ? "text-muted" : "text-ivory/75"}`}>(leave empty to send as soon as it&apos;s ready)</span>
          </span>
          <input name="reveal_on" type="date" defaultValue={revealOn} className={`${inputCls} sm:max-w-[260px]`} />
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={pending}
          className={`inline-flex min-h-12 cursor-pointer items-center justify-center rounded-full border-0 px-7 py-3 text-[15px] font-medium tracking-[0.02em] transition-colors disabled:cursor-not-allowed disabled:opacity-60 max-sm:w-full ${
            light ? "bg-forest text-ivory hover:bg-ink" : "bg-ivory text-forest hover:bg-white"
          }`}
        >
          {pending ? "Saving…" : "Save delivery details"}
        </button>
        {state.error && <span role="alert" className={`text-sm ${light ? "text-red-800" : "text-red-200"}`}>{state.error}</span>}
        {state.ok && <span role="status" className={`text-sm ${light ? "text-forest" : "text-gold-light"}`}>{state.ok}</span>}
      </div>
    </form>
  );
}
