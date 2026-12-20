"use client";

import { useActionState, useState } from "react";
import { startPayment, type PayState } from "./actions";
import { formatUSD } from "@/lib/catalog";
import dynamic from "next/dynamic";

// Stripe's in-page card form: its code loads only after a friend taps Pay
const EmbeddedPay = dynamic(() => import("./EmbeddedPay"), { ssr: false });

type Option = { id: string; title: string; photo?: string | null; city?: string; votes?: number };

const inputCls =
  "w-full rounded-[3px] border border-line bg-white px-4 py-3.5 text-base text-ink transition-colors placeholder:text-[#8A857B] focus:border-forest focus:outline-none focus-visible:ring-2 focus-visible:ring-forest/20";
const labelCls = "flex flex-col gap-2 text-sm font-medium text-ink";
const chipBase =
  "flex min-h-12 cursor-pointer flex-col items-center justify-center rounded-full border px-4 py-2 text-[15px] leading-tight transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest";
const chipOn = "border-forest bg-forest text-ivory";
const chipOff = "border-line bg-white text-ink hover:border-ink";

function Step({ n, children }: { n?: string; children: React.ReactNode }) {
  return (
    <legend className="label-caps mb-3 flex items-center gap-2 p-0 text-gold">
      {n && <span className="font-serif text-[15px] tracking-normal normal-case">{n}</span>}
      {children}
    </legend>
  );
}

// One form, one tap: amount + (vote) + name -> Stripe Checkout
export default function PayForm({ slug, chips, minCents, options, notePlaceholder }: { slug: string; chips: number[]; minCents: number; options: Option[]; notePlaceholder: string }) {
  const [state, action, pending] = useActionState<PayState, FormData>(startPayment, {});
  const [amount, setAmount] = useState(chips[0] / 100);
  const [other, setOther] = useState(false);
  const [otherText, setOtherText] = useState("");
  const [option, setOption] = useState(options.length > 1 ? "" : options[0]?.id ?? "");
  const voting = options.length > 1;
  const [closed, setClosed] = useState<string | null>(null); // "Change amount" closes Stripe's form
  const paying = Boolean(state.clientSecret && state.clientSecret !== closed);

  return (
    <>
    {paying && <EmbeddedPay clientSecret={state.clientSecret!} onBack={() => setClosed(state.clientSecret!)} />}
    <form action={action} className={`flex flex-col gap-7 ${paying ? "hidden" : ""}`}>
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="amount" value={amount} />
      {voting && <input type="hidden" name="option" value={option} />}

      {voting && (
        <fieldset className="m-0 min-w-0 border-0 p-0">
          <Step n="I">Vote for your favorite</Step>
          <div className="flex flex-col gap-2.5">
            {options.map((o) => {
              const on = option === o.id;
              return (
                <button
                  type="button"
                  key={o.id}
                  onClick={() => setOption(o.id)}
                  aria-pressed={on}
                  className={`flex min-h-[72px] w-full cursor-pointer items-center gap-4 border p-2 pr-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest ${
                    on ? "border-forest bg-[color:color-mix(in_srgb,var(--color-forest)_6%,white)]" : "border-line bg-white hover:border-ink"
                  }`}
                >
                  {o.photo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={o.photo} alt="" className="h-14 w-14 shrink-0 object-cover" />
                  ) : (
                    <span aria-hidden="true" className="flex h-14 w-14 shrink-0 items-center justify-center bg-sand font-serif text-[22px] text-gold">
                      {o.title.charAt(0)}
                    </span>
                  )}
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="font-serif text-[19px] leading-tight text-ink">{o.title}</span>
                    {(o.city || o.votes !== undefined) && (
                      <span className="text-xs text-muted">
                        {o.city}
                        {o.city && o.votes !== undefined && " · "}
                        {o.votes !== undefined && `${o.votes} ${o.votes === 1 ? "vote" : "votes"}`}
                      </span>
                    )}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${on ? "border-forest bg-forest text-ivory" : "border-[#B9AF9C] bg-white text-transparent"}`}
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      <fieldset className="m-0 min-w-0 border-0 p-0">
        <Step n={voting ? "II" : undefined}>Choose your part</Step>
        <div className="grid grid-cols-2 gap-2.5">
          {chips.map((c, i) => {
            const on = !other && amount === c / 100;
            return (
              <button type="button" key={c} onClick={() => { setAmount(c / 100); setOther(false); }} aria-pressed={on} className={`${chipBase} ${on ? chipOn : chipOff}`}>
                <span className="font-medium tabular-nums">{formatUSD(c)}</span>
                {i === 0 && <span className={`text-[10px] tracking-[0.16em] uppercase ${on ? "text-gold-light" : "text-gold"}`}>Suggested</span>}
              </button>
            );
          })}
          <button type="button" onClick={() => { setOther(true); setOtherText(""); setAmount(0); }} aria-pressed={other} className={`${chipBase} ${other ? chipOn : chipOff}`}>
            Other amount
          </button>
        </div>
        {other && (
          <div className="mt-3 flex flex-col gap-1.5">
            <div className="flex items-center rounded-[3px] border border-line bg-white focus-within:border-forest focus-within:ring-2 focus-within:ring-forest/20">
              <span className="pl-4 text-sm text-muted" aria-hidden="true">US$</span>
              <input
                type="text"
                inputMode="numeric"
                autoFocus
                placeholder={String(minCents / 100)}
                className="w-full border-0 bg-transparent px-2 py-3.5 text-base text-ink tabular-nums focus:outline-none"
                value={otherText}
                onChange={(e) => { const digits = e.target.value.replace(/\D/g, "").replace(/^0+/, "").slice(0, 6); setOtherText(digits); setAmount(Number(digits || 0)); }}
                aria-label="Your amount in US dollars"
              />
            </div>
            <span className="text-xs text-muted">Minimum {formatUSD(minCents)}</span>
          </div>
        )}
      </fieldset>

      <div className="flex flex-col gap-5">
        <label className={labelCls}>
          Your name
          <input name="name" required maxLength={60} autoComplete="name" placeholder="So the group knows you're in" className={inputCls} />
        </label>
        <label className={labelCls}>
          <span>
            A message for the card <span className="font-normal text-muted">(optional)</span>
          </span>
          <textarea name="note" maxLength={280} rows={3} placeholder={notePlaceholder} className={`${inputCls} resize-none`} />
        </label>
        <label className="flex min-h-11 cursor-pointer items-center gap-3 border-t border-line pt-4 text-sm text-muted">
          <input type="checkbox" name="tip" className="h-5 w-5 shrink-0 cursor-pointer accent-forest" />
          <span>
            Add a 5% tip to support Salut <span className="text-ink tabular-nums">({formatUSD(Math.round(amount * 5))})</span>
          </span>
        </label>
      </div>

      {state.error && (
        <p className="m-0 border-l-2 border-red-800 bg-red-50 px-4 py-3 text-sm text-red-900" role="alert">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending || (voting && !option) || amount * 100 < minCents}
        className="btn-primary w-full cursor-pointer border-0 py-[18px] text-base disabled:cursor-not-allowed disabled:opacity-55 disabled:hover:bg-forest"
      >
        {pending ? "Opening secure payment…" : `Pay ${formatUSD(Math.round(amount * 100))}${voting ? " and vote" : ""}`}
      </button>
      {voting && !option && <p className="-mt-4 text-center text-xs text-muted">Pick your favorite above to continue.</p>}
    </form>
    </>
  );
}
