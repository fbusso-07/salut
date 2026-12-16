"use client";

import { useActionState, useState } from "react";
import { checkCode, markRedeemed, type CheckResult } from "./actions";
import { formatUSD, peopleLabel } from "@/lib/catalog";
import { formatBooking } from "@/lib/booking";

const focusIvory = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-light";

// At the door: type the ticket code, check the name against their ID, mark it as used (works only once).
export default function CheckCode() {
  const [state, action, pending] = useActionState<CheckResult, FormData>(checkCode, {});
  const v = state.voucher;
  const [usedId, setUsedId] = useState<string | null>(null);
  const used = v && (v.status === "redeemed" || usedId === v.id);
  return (
    <section aria-labelledby="check-code-title" className="grid grid-cols-1 gap-8 bg-forest p-6 text-ivory md:p-10 lg:grid-cols-[1fr_1.1fr] lg:gap-12">
      <div className="flex flex-col gap-5">
        <div className="label-caps text-gold-light">At the door</div>
        <h2 id="check-code-title" className="m-0 font-serif text-[34px] leading-[1.05] font-medium md:text-[44px]">Check a code</h2>
        <p className="m-0 max-w-[440px] text-[15px] leading-relaxed text-ivory/80">
          Type the code on the guest&apos;s ticket. Check the name against their ID, then mark it as used. Each code works once.
        </p>
        <form action={action} className="flex flex-col gap-3 pt-1 sm:flex-row">
          <label htmlFor="voucher-code" className="sr-only">Ticket code</label>
          <input
            id="voucher-code"
            name="code"
            required
            placeholder="SALUT-A834"
            maxLength={60}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            className="h-14 w-full min-w-0 rounded-[4px] border border-ivory/30 bg-ivory px-5 font-mono text-[18px] tracking-[0.12em] text-ink uppercase placeholder:text-muted focus:border-gold-light focus:ring-2 focus:ring-gold-light/50 focus:outline-none sm:max-w-[300px]"
          />
          <button
            type="submit"
            disabled={pending}
            className={`inline-flex h-14 cursor-pointer items-center justify-center rounded-full border-0 bg-gold-light px-8 text-[15px] font-medium text-ink transition-colors hover:bg-ivory disabled:cursor-wait disabled:opacity-70 ${focusIvory}`}
          >
            {pending ? "Checking…" : "Check code"}
          </button>
        </form>
        {state.error && (
          <p className="m-0 rounded-[4px] bg-ivory px-4 py-3 text-[14px] text-red-800" role="alert">
            {state.error}
          </p>
        )}
      </div>

      <div aria-live="polite" className="min-w-0">
        {v ? (
          <div
            className={`flex h-full flex-col gap-4 border-t-4 bg-ivory p-6 text-ink md:p-8 ${v.status === "redeemed" && usedId !== v.id ? "border-red-800" : "border-gold-light"}`}
            role="status"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[13px] tracking-[0.12em] text-gold">
                {v.code}
                {v.booking_ref ? ` · ${v.booking_ref}` : ""}
              </span>
              {usedId === v.id ? (
                <span className="rounded-full bg-forest px-2.5 py-1 text-[11px] font-semibold tracking-[0.1em] text-ivory uppercase">Marked as used</span>
              ) : used ? (
                <span className="rounded-full bg-red-800 px-2.5 py-1 text-[11px] font-semibold tracking-[0.1em] text-white uppercase">Already used</span>
              ) : (
                <span className="rounded-full bg-gold-light px-2.5 py-1 text-[11px] font-semibold tracking-[0.1em] text-ink uppercase">Valid</span>
              )}
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-[12px] text-muted">Guest name · check it against their ID</span>
              <span className="font-serif text-[34px] leading-[1.05] break-words md:text-[40px]">{v.recipient}</span>
            </div>
            <dl className="m-0 grid grid-cols-1 gap-3 border-t border-line pt-4 text-[14px] sm:grid-cols-2">
              <div className="flex flex-col gap-0.5">
                <dt className="text-[12px] text-muted">Gift</dt>
                <dd className="m-0">{v.title}{v.guests ? ` · ${peopleLabel(v.guests)}` : ""}</dd>
              </div>
              <div className="flex flex-col gap-0.5">
                <dt className="text-[12px] text-muted">Date</dt>
                <dd className="m-0">{v.booking_at ? formatBooking(v.booking_at) : "No date booked yet"}</dd>
              </div>
              {v.extra_credit_cents > 0 && (
                <div className="flex flex-col gap-0.5">
                  <dt className="text-[12px] text-muted">Extra credit</dt>
                  <dd className="m-0 font-medium text-forest">{formatUSD(v.extra_credit_cents)}</dd>
                </div>
              )}
            </dl>
            <div className="mt-auto pt-2">
              {usedId === v.id ? (
                <p className="m-0 font-medium text-forest">Marked as used. Enjoy the visit!</p>
              ) : used ? (
                <p className="m-0 font-medium text-red-800">This code was already used. Do not accept it again.</p>
              ) : (
                <form action={markRedeemed} onSubmit={() => setUsedId(v.id)}>
                  <input type="hidden" name="id" value={v.id} />
                  <button
                    type="submit"
                    className="inline-flex h-12 w-full cursor-pointer items-center justify-center rounded-full border-0 bg-forest px-7 text-[15px] font-medium text-ivory transition-colors hover:bg-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest sm:w-auto"
                  >
                    ID checked · Mark as used
                  </button>
                </form>
              )}
            </div>
          </div>
        ) : (
          <div className="hidden h-full flex-col justify-center gap-3 border border-dashed border-ivory/30 p-8 lg:flex">
            <span className="font-serif text-[24px] leading-tight text-ivory/90">The guest&apos;s name appears here.</span>
            <span className="text-[14px] leading-relaxed text-ivory/70">With the gift, the booked date and any extra credit.</span>
          </div>
        )}
      </div>
    </section>
  );
}
