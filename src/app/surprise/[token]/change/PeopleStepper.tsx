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

  return (
    <form action={action} className="flex flex-col gap-4 border border-line bg-white p-6">
      <input type="hidden" name="token" value={token} />
      <input type="hidden" name="item" value={itemId} />
      <input type="hidden" name="guests" value={people} />
      <div className="flex flex-wrap items-center gap-4">
        <span className="font-medium">For how many people?</span>
        <div className="flex items-center gap-3">
          <button type="button" aria-label="One person less" disabled={people <= min} onClick={() => setPeople(clampGuests(item, people - 1))} className="h-10 w-10 cursor-pointer rounded-full border border-ink bg-transparent text-xl disabled:cursor-default disabled:opacity-30">−</button>
          <span className="w-10 text-center font-serif text-[32px]" aria-live="polite">{people}</span>
          <button type="button" aria-label="One person more" disabled={people >= max} onClick={() => setPeople(clampGuests(item, people + 1))} className="h-10 w-10 cursor-pointer rounded-full border border-ink bg-transparent text-xl disabled:cursor-default disabled:opacity-30">+</button>
        </div>
        <span className="text-sm text-muted">From {min} to {max}</span>
      </div>
      <div className="text-sm">
        Total for {peopleLabel(people)}: <b>{formatUSD(total)}</b> · Your gift covers {formatUSD(value)} →{" "}
        <b className="text-forest">{diff > 0 ? `you pay ${formatUSD(diff)}` : diff < 0 ? `${formatUSD(-diff)} stays as credit` : "same value"}</b>
      </div>
      <button type="submit" disabled={pending || people === current} className="w-fit cursor-pointer rounded-full border-0 bg-forest px-6 py-3 text-sm text-ivory hover:bg-ink disabled:cursor-default disabled:opacity-50">
        {pending ? "One moment…" : people === current ? "This is your current gift" : diff > 0 ? `Confirm and pay ${formatUSD(diff)}` : "Confirm"}
      </button>
      {state.error && <p className="m-0 text-sm text-red-800" role="alert">{state.error}</p>}
    </form>
  );
}
