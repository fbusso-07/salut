"use client";

import { useActionState } from "react";
import { resendSurpriseLink } from "./actions";

export default function RedeemForm() {
  const [state, action, pending] = useActionState(resendSurpriseLink, null);
  return (
    <form action={action} className="flex flex-col gap-3">
      <label htmlFor="redeem-email" className="text-[14px] font-medium">Your email</label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input id="redeem-email" name="email" type="email" required autoComplete="email" placeholder="you@email.com" className="min-h-12 flex-1 rounded-full border border-line bg-white px-5 text-[15px] outline-none focus:border-forest" />
        <button type="submit" disabled={pending} className="btn-primary disabled:opacity-60">{pending ? "Sending…" : "Send me my gift"}</button>
      </div>
      {state && <p role="status" className={`m-0 text-[14px] ${state.done ? "text-forest" : "text-red-800"}`}>{state.message}</p>}
    </form>
  );
}
