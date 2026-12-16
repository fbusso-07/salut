"use client";

import { useActionState, useState } from "react";
import { changeGift, type ActionState } from "../actions";
import { clampGuests, formatUSD, peopleLabel, priceForGuests, type Sizable } from "@/lib/catalog";

// "For how many people?  [ − ]  4  [ + ]". The price shown here is only a preview:
// the server calculates it again when the person confirms.
export default function PeopleStepper({ token, itemId, item, current, value }: { token: string; itemId: string; item: Sizable; current: number; value: number }) {
  const [people, setPeople] = useState(current);
  const [state, action, pending] = useActionState<ActionState, FormData>(changeGift, {});
  const total = priceForGuests(item, people);
  const diff = total - value;
  const min = item.min_guests;
  const max = item.max_guests ?? item.guests;
  const stepBtn =
    "flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-ink bg-transparent text-[22px] leading-none text-ink transition-colors hover:bg-ink hover:text-ivory focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:cursor-default disabled:border-line disabled:text-muted disabled:opacity-50 disabled:hover:bg-transparent";

  return (
    <form action={action} className="grid grid-cols-1 border border-line bg-white md:grid-cols-[1fr_1.1fr]">
      <input type="hidden" name="token" value={token} />
      <input type="hidden" name="item" value={itemId} />
      <input type="hidden" name="guests" value={people} />

      <div className="flex flex-col items-center justify-center gap-4 border-b border-line p-8 md:border-r md:border-b-0 md:p-10">
        <span id="people-label" className="label-caps text-muted">For how many people?</span>
        <div className="flex items-center gap-6" role="group" aria-labelledby="people-label">
          <button type="button" aria-label="One person less" disabled={people <= min} onClick={() => setPeople(clampGuests(item, people - 1))} className={stepBtn}>
            −
          </button>
          <span className="w-16 text-center font-serif text-[56px] leading-none" aria-live="polite">
            {people}
          </span>
          <button type="button" aria-label="One person more" disabled={people >= max} onClick={() => setPeople(clampGuests(item, people + 1))} className={stepBtn}>
            +
          </button>
        </div>
        <span className="text-[13px] text-muted">
          From {min} to {max} people
        </span>
      </div>

      <div className="flex flex-col gap-5 p-8 md:p-10">
        <dl className="m-0 flex flex-col text-[15px]">
          <div className="flex items-baseline justify-between gap-4 py-2.5">
            <dt className="text-muted">Total for {peopleLabel(people)}</dt>
            <dd className="m-0 font-medium">{formatUSD(total)}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-4 border-b border-line py-2.5">
            <dt className="text-muted">Your gift covers</dt>
            <dd className="m-0 font-medium">{formatUSD(value)}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-4 pt-4" aria-live="polite">
            <dt className="label-caps text-muted">{diff > 0 ? "You pay" : diff < 0 ? "Stays as credit" : "Difference"}</dt>
            <dd className={`m-0 font-serif text-[28px] leading-none ${diff > 0 ? "text-gold" : "text-forest"}`}>
              {diff > 0 ? formatUSD(diff) : diff < 0 ? formatUSD(-diff) : "Same value"}
            </dd>
          </div>
        </dl>
        <button type="submit" disabled={pending || people === current} className="btn-primary w-full cursor-pointer border-0 disabled:cursor-default disabled:opacity-50">
          {pending ? "One moment…" : people === current ? "This is your current gift" : diff > 0 ? `Confirm and pay ${formatUSD(diff)}` : "Confirm"}
        </button>
        {state.error && (
          <p className="m-0 border-l-2 border-red-800 bg-red-50 px-3 py-2 text-[14px] text-red-800" role="alert">
            {state.error}
          </p>
        )}
      </div>
    </form>
  );
}
