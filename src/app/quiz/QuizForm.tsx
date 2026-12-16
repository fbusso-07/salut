"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { recommend, type QuizState } from "./actions";
import PhotoBox from "@/components/PhotoBox";
import TierBadge from "@/components/TierBadge";
import { formatUSD } from "@/lib/catalog";

const LOVES = ["Food & wine", "Wellness & spa", "Adventure", "Nature", "Style & fashion", "Sport", "Time at home", "Travel", "Celebrating with friends"];
const BUDGETS = [
  ["low", "Up to US$30"],
  ["mid", "US$30–60"],
  ["high", "US$60–150"],
  ["top", "US$150+"],
] as const;

const inputCls = "w-full rounded border border-line bg-white px-4 py-3 text-base text-ink focus:border-forest focus:outline-none";
const chip = (on: boolean) => `cursor-pointer rounded-full border px-4 py-2 text-sm ${on ? "border-forest bg-forest text-ivory" : "border-line bg-white text-ink"}`;

export default function QuizForm() {
  const [state, action, pending] = useActionState<QuizState, FormData>(recommend, {});
  const [loves, setLoves] = useState<string[]>([]);
  const [budget, setBudget] = useState("mid");
  const [country, setCountry] = useState("US");

  return (
    <div className="flex flex-col gap-10">
      <form action={action} className="flex flex-col gap-7">
        {loves.map((l) => <input key={l} type="hidden" name="loves" value={l} />)}
        <input type="hidden" name="budget" value={budget} />
        <input type="hidden" name="country" value={country} />

        <div className="grid gap-5 sm:grid-cols-2">
          <label className="flex flex-col gap-2 text-sm font-medium">
            1. Who is it for?
            <input name="name" maxLength={40} placeholder="Sofía" className={inputCls} />
          </label>
          <label className="flex flex-col gap-2 text-sm font-medium">
            They are your…
            <select name="relation" className={inputCls} defaultValue="friend">
              <option value="friend">Friend</option>
              <option value="partner">Partner</option>
              <option value="parent">Parent</option>
              <option value="sibling">Sibling</option>
              <option value="coworker">Coworker / boss</option>
            </select>
          </label>
        </div>

        <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
          <legend className="mb-2 text-sm font-medium">2. What do they love? <span className="font-normal text-muted">(pick any)</span></legend>
          <div className="flex flex-wrap gap-2">
            {LOVES.map((l) => (
              <button type="button" key={l} aria-pressed={loves.includes(l)} className={chip(loves.includes(l))}
                onClick={() => setLoves((c) => (c.includes(l) ? c.filter((x) => x !== l) : [...c, l]))}>
                {l}
              </button>
            ))}
          </div>
          <input name="details" maxLength={300} placeholder="Anything else? e.g. just moved to New York, loves Malbec" className={`${inputCls} mt-2`} />
        </fieldset>

        <div className="grid gap-5 sm:grid-cols-2">
          <label className="flex flex-col gap-2 text-sm font-medium">
            3. How many friends chip in?
            <input name="people" type="number" min={2} max={100} defaultValue={10} className={inputCls} />
          </label>
          <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
            <legend className="mb-2 text-sm font-medium">4. Where?</legend>
            <div className="flex gap-2">
              {[["US", "United States"], ["AR", "Argentina"]].map(([v, l]) => (
                <button type="button" key={v} aria-pressed={country === v} className={chip(country === v)} onClick={() => setCountry(v)}>{l}</button>
              ))}
            </div>
          </fieldset>
        </div>

        <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
          <legend className="mb-2 text-sm font-medium">5. Budget per person</legend>
          <div className="flex flex-wrap gap-2">
            {BUDGETS.map(([v, l]) => (
              <button type="button" key={v} aria-pressed={budget === v} className={chip(budget === v)} onClick={() => setBudget(v)}>{l}</button>
            ))}
          </div>
        </fieldset>

        <button type="submit" disabled={pending} className="cursor-pointer rounded-full border-0 bg-forest px-[30px] py-[18px] text-base font-medium text-ivory hover:bg-ink disabled:opacity-60">
          {pending ? "Finding the perfect gift…" : "Show me 3 ideas"}
        </button>
        {state.error && <p className="m-0 text-red-800" role="alert">{state.error}</p>}
      </form>

      {state.picks && (
        <section className="flex flex-col gap-4" aria-live="polite">
          <h2 className="m-0 font-serif text-[34px] font-medium">{state.intro ?? "Our picks"}</h2>
          <div className="grid gap-5 md:grid-cols-3">
            {state.picks.map((p) => (
              <div key={p.slug} className="flex flex-col border border-line bg-white">
                <PhotoBox src={p.photo_url} label={p.title} className="h-[170px]" />
                <div className="flex grow flex-col gap-2 p-5">
                  <div className="text-xs font-semibold text-gold"><TierBadge tier={p.tier} withTagline={false} /></div>
                  <div className="font-serif text-[24px] leading-tight">{p.title}</div>
                  <div className="text-sm text-muted">{p.city} · {formatUSD(p.price_cents)}</div>
                  <p className="m-0 grow text-[15px] leading-normal">“{p.reason}”</p>
                  <Link href={`/start?item=${p.slug}`} className="mt-2 rounded-full bg-forest px-5 py-3 text-center text-sm text-ivory no-underline hover:bg-ink">
                    Start a group gift
                  </Link>
                </div>
              </div>
            ))}
          </div>
          <p className="m-0 text-xs text-muted">Suggestions by AI, chosen only from Salut&apos;s real collection.</p>
        </section>
      )}
    </div>
  );
}
