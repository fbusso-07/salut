"use client";

import { useActionState, useState } from "react";
import { checkCode, markRedeemed, type CheckResult } from "./actions";
import { formatUSD, peopleLabel } from "@/lib/catalog";
import { formatBooking } from "@/lib/booking";

const inputCls = "w-full rounded border border-line bg-white px-4 py-3 text-base text-ink uppercase focus:border-forest focus:outline-none";

// At the door: type the ticket code, check the name against their ID, mark it as used (works only once).
export default function CheckCode() {
  const [state, action, pending] = useActionState<CheckResult, FormData>(checkCode, {});
  const v = state.voucher;
  const [usedId, setUsedId] = useState<string | null>(null);
  const used = v && (v.status === "redeemed" || usedId === v.id);
  return (
    <section className="flex flex-col gap-4 border border-forest bg-white p-6">
      <div>
        <h2 className="m-0 font-serif text-[30px] font-medium">Check a code</h2>
        <p className="m-0 text-sm text-muted">When a guest arrives, type the code on their ticket. Check the name with their ID, then mark it as used.</p>
      </div>
      <form action={action} className="flex flex-wrap gap-3">
        <input name="code" required placeholder="SALUT-A834" maxLength={60} className={`${inputCls} max-w-[260px]`} autoComplete="off" />
        <button type="submit" disabled={pending} className="cursor-pointer rounded-full border-0 bg-forest px-6 py-3 text-ivory hover:bg-ink disabled:opacity-60">{pending ? "Checking…" : "Check"}</button>
      </form>
      {state.error && <p className="m-0 text-red-800" role="alert">{state.error}</p>}
      {v && (
        <div className={`flex flex-col gap-2 rounded border p-5 ${v.status === "redeemed" ? "border-red-800 bg-red-50" : "border-forest bg-forest/5"}`} role="status">
          <div className="text-xs font-semibold tracking-[0.18em] text-gold">{v.code}{v.booking_ref ? ` · ${v.booking_ref}` : ""}</div>
          <div className="font-serif text-[28px] leading-tight">{v.recipient}</div>
          <div className="text-sm">{v.title}{v.guests ? ` · ${peopleLabel(v.guests)}` : ""}</div>
          <div className="text-sm text-muted">{v.booking_at ? `Booked for ${formatBooking(v.booking_at)}` : "No date booked yet"}{v.extra_credit_cents > 0 ? ` · ${formatUSD(v.extra_credit_cents)} extra credit` : ""}</div>
          {usedId === v.id ? (
            <p className="m-0 font-semibold text-forest">Marked as used ✓ Enjoy the visit!</p>
          ) : used ? (
            <p className="m-0 font-semibold text-red-800">Already used. Do not accept it again.</p>
          ) : (
            <form action={markRedeemed} onSubmit={() => setUsedId(v.id)}>
              <input type="hidden" name="id" value={v.id} />
              <button type="submit" className="mt-2 cursor-pointer rounded-full border-0 bg-forest px-6 py-3 text-ivory hover:bg-ink">
                ID checked · Mark as used
              </button>
            </form>
          )}
        </div>
      )}
    </section>
  );
}
