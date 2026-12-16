"use client";

import { useActionState, useState } from "react";
import { startPayment, type PayState } from "./actions";
import { formatUSD } from "@/lib/catalog";

type Option = { id: string; title: string };

const inputCls = "w-full rounded border border-line bg-white px-4 py-3 text-base text-ink focus:border-forest focus:outline-none";

// One form, one tap: amount + (vote) + name -> Stripe Checkout
export default function PayForm({ slug, chips, minCents, options }: { slug: string; chips: number[]; minCents: number; options: Option[] }) {
  const [state, action, pending] = useActionState<PayState, FormData>(startPayment, {});
  const [amount, setAmount] = useState(chips[0] / 100);
  const [other, setOther] = useState(false);
  const [otherText, setOtherText] = useState("");
  const [option, setOption] = useState(options.length > 1 ? "" : options[0]?.id ?? "");

  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="amount" value={amount} />
      {options.length > 1 && <input type="hidden" name="option" value={option} />}

      {options.length > 1 && (
        <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
          <legend className="mb-2 font-medium">1. Vote for your favorite</legend>
          <div className="flex flex-wrap gap-2">
            {options.map((o) => (
              <button type="button" key={o.id} onClick={() => setOption(o.id)} aria-pressed={option === o.id}
                className={`cursor-pointer rounded-full border px-5 py-3 text-sm ${option === o.id ? "border-forest bg-forest text-ivory" : "border-line bg-white text-ink"}`}>
                {o.title}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
        <legend className="mb-2 font-medium">{options.length > 1 ? "2. " : ""}Choose your part</legend>
        <div className="flex flex-wrap gap-2">
          {chips.map((c, i) => (
            <button type="button" key={c} onClick={() => { setAmount(c / 100); setOther(false); }} aria-pressed={!other && amount === c / 100}
              className={`cursor-pointer rounded-full border px-5 py-3 text-sm ${!other && amount === c / 100 ? "border-forest bg-forest text-ivory" : "border-line bg-white text-ink"}`}>
              {formatUSD(c)}{i === 0 && " · suggested"}
            </button>
          ))}
          <button type="button" onClick={() => { setOther(true); setOtherText(""); setAmount(0); }} aria-pressed={other}
            className={`cursor-pointer rounded-full border px-5 py-3 text-sm ${other ? "border-forest bg-forest text-ivory" : "border-line bg-white text-ink"}`}>
            Other amount
          </button>
        </div>
        {other && (
          <label className="flex items-center gap-2 text-sm">
            US$
            <input type="text" inputMode="numeric" autoFocus placeholder={String(minCents / 100)} className={`${inputCls} max-w-[160px]`} value={otherText}
              onChange={(e) => { const digits = e.target.value.replace(/\D/g, "").replace(/^0+/, "").slice(0, 6); setOtherText(digits); setAmount(Number(digits || 0)); }}
              aria-label="Your amount in US dollars" />
            <span className="text-muted">minimum {formatUSD(minCents)}</span>
          </label>
        )}
      </fieldset>

      <label className="flex flex-col gap-2 text-sm font-medium">
        Your name
        <input name="name" required maxLength={60} placeholder="So the group knows you're in" className={inputCls} />
      </label>
      <label className="flex flex-col gap-2 text-sm font-medium">
        A message for the card <span className="font-normal text-muted">(optional)</span>
        <textarea name="note" maxLength={280} rows={2} placeholder="Happy birthday! 🥂" className={inputCls} />
      </label>
      <label className="flex items-center gap-2 text-sm text-muted">
        <input type="checkbox" name="tip" /> Add a 5% tip to support Salut ({formatUSD(Math.round(amount * 5))})
      </label>

      {state.error && <p className="m-0 text-red-800" role="alert">{state.error}</p>}

      <button type="submit" disabled={pending || (options.length > 1 && !option) || amount * 100 < minCents}
        className="cursor-pointer rounded-full border-0 bg-forest px-[30px] py-[18px] text-base font-medium text-ivory hover:bg-ink disabled:opacity-60">
        {pending ? "Opening secure payment…" : `Pay ${formatUSD(Math.round(amount * 100))}${options.length > 1 ? " and vote" : ""}`}
      </button>
    </form>
  );
}
