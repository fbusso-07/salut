"use client";

import Link from "next/link";
import { useActionState, useEffect, useId, useRef, useState } from "react";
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

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest";
const inputCls = `h-12 w-full rounded-[2px] border border-line bg-white px-4 text-[16px] text-ink placeholder:text-muted/60 focus:border-forest focus:outline-none ${focusRing}`;
const fieldLabel = "flex flex-col gap-2 text-[13px] font-medium text-ink";
const chip = (on: boolean) =>
  `inline-flex min-h-11 cursor-pointer items-center rounded-full border px-5 text-[14px] transition-colors ${focusRing} ${
    on ? "border-forest bg-forest text-ivory" : "border-line bg-white text-ink hover:border-ink"
  }`;

// One numbered question: number + title on the left (desktop), answers on the right, hairline above
function Step({ n, title, hint, children }: { n: string; title: string; hint?: string; children: React.ReactNode }) {
  const id = useId();
  return (
    <div
      role="group"
      aria-labelledby={id}
      className="grid min-w-0 grid-cols-1 gap-5 border-t border-line pt-8 md:grid-cols-[minmax(0,280px)_minmax(0,1fr)] md:gap-12 md:pt-10"
    >
      <div className="flex flex-col gap-2">
        <span aria-hidden="true" className="font-serif text-[22px] leading-none text-gold">{n}</span>
        <h2 id={id} className="m-0 font-serif text-[28px] leading-[1.1] font-medium md:text-[32px]">{title}</h2>
        {hint && <p className="m-0 text-[14px] text-muted">{hint}</p>}
      </div>
      <div className="flex min-w-0 flex-col gap-4">{children}</div>
    </div>
  );
}

export default function QuizForm() {
  const [state, action, pending] = useActionState<QuizState, FormData>(recommend, {});
  const [loves, setLoves] = useState<string[]>([]);
  const [budget, setBudget] = useState("mid");
  const [country, setCountry] = useState("US");
  const results = useRef<HTMLElement>(null);

  // Bring the suggestions into view when they arrive
  useEffect(() => {
    if (state.picks) results.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [state.picks]);

  return (
    <div className="flex flex-col gap-20 md:gap-28">
      <form action={action} className="flex flex-col gap-10 md:gap-12">
        {loves.map((l) => <input key={l} type="hidden" name="loves" value={l} />)}
        <input type="hidden" name="budget" value={budget} />
        <input type="hidden" name="country" value={country} />

        <Step n="01" title="Who is it for?">
          <div className="grid gap-5 sm:grid-cols-2">
            <label className={fieldLabel}>
              Their name
              <input name="name" maxLength={40} placeholder="Sofía" autoComplete="off" className={inputCls} />
            </label>
            <label className={fieldLabel}>
              They are your…
              <select name="relation" className={`${inputCls} cursor-pointer`} defaultValue="friend">
                <option value="friend">Friend</option>
                <option value="partner">Partner</option>
                <option value="parent">Parent</option>
                <option value="sibling">Sibling</option>
                <option value="coworker">Coworker / boss</option>
              </select>
            </label>
          </div>
        </Step>

        <Step n="02" title="What do they love?" hint="Pick as many as you like.">
          <div className="flex flex-wrap gap-2">
            {LOVES.map((l) => (
              <button
                type="button"
                key={l}
                aria-pressed={loves.includes(l)}
                className={chip(loves.includes(l))}
                onClick={() => setLoves((c) => (c.includes(l) ? c.filter((x) => x !== l) : [...c, l]))}
              >
                {l}
              </button>
            ))}
          </div>
          <label className={`${fieldLabel} mt-2`}>
            Anything else?
            <input name="details" maxLength={300} placeholder="e.g. just moved to New York, loves Malbec" className={inputCls} />
          </label>
        </Step>

        <Step n="03" title="The group">
          <div className="grid gap-5 sm:grid-cols-2">
            <label className={fieldLabel}>
              How many friends chip in?
              <input name="people" type="number" inputMode="numeric" min={2} max={100} defaultValue={10} className={inputCls} />
            </label>
            <div className="flex flex-col gap-2">
              <span className="text-[13px] font-medium" id="quiz-where">Where?</span>
              <div className="flex flex-wrap gap-2" role="group" aria-labelledby="quiz-where">
                {[["US", "United States"], ["AR", "Argentina"]].map(([v, l]) => (
                  <button type="button" key={v} aria-pressed={country === v} className={chip(country === v)} onClick={() => setCountry(v)}>
                    {l}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Step>

        <Step n="04" title="Budget per person" hint="What each friend would happily chip in.">
          <div className="flex flex-wrap gap-2">
            {BUDGETS.map(([v, l]) => (
              <button type="button" key={v} aria-pressed={budget === v} className={chip(budget === v)} onClick={() => setBudget(v)}>
                {l}
              </button>
            ))}
          </div>
        </Step>

        <div className="flex flex-col gap-4 border-t border-line pt-8 md:grid md:grid-cols-[minmax(0,280px)_minmax(0,1fr)] md:gap-12 md:pt-10">
          <span aria-hidden="true" className="hidden md:block" />
          <div className="flex flex-col items-stretch gap-4 sm:items-start">
            <button type="submit" disabled={pending} className={`btn-primary cursor-pointer border-0 disabled:cursor-wait disabled:opacity-70 ${focusRing}`}>
              {pending ? "Finding the perfect gift…" : "Show me 3 ideas"}
            </button>
            <p className="m-0 text-[13px] text-muted">Suggestions by AI, chosen only from Salut&apos;s real collection.</p>
            {state.error && (
              <p className="m-0 border-l-2 border-gold pl-4 text-[15px] text-ink" role="alert">
                {state.error}
              </p>
            )}
          </div>
        </div>
      </form>

      {/* Placeholder cards while the concierge thinks */}
      {pending && !state.picks && (
        <div className="grid grid-cols-1 gap-x-5 gap-y-12 md:grid-cols-3" role="status" aria-label="Finding the perfect gift">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex flex-col gap-4">
              <div className="aspect-[4/5] animate-pulse bg-sand motion-reduce:animate-none" />
              <div className="h-3 w-24 animate-pulse bg-sand motion-reduce:animate-none" />
              <div className="h-7 w-3/4 animate-pulse bg-sand motion-reduce:animate-none" />
            </div>
          ))}
        </div>
      )}

      {state.picks && (
        <section ref={results} className="flex scroll-mt-28 flex-col gap-10 border-t border-ink pt-10 md:gap-14 md:pt-14" aria-live="polite">
          <div className="flex max-w-[720px] flex-col gap-4">
            <div className="label-caps text-gold">Chosen for you</div>
            <h2 className="m-0 font-serif text-[36px] leading-[1.05] font-medium md:text-[52px]">{state.intro ?? "Our picks"}</h2>
          </div>
          <div className={`grid grid-cols-1 gap-x-5 gap-y-14 md:grid-cols-3 lg:gap-x-8 ${pending ? "opacity-50" : ""}`}>
            {state.picks.map((p) => (
              <article key={p.slug} className="flex min-w-0 flex-col gap-5">
                <Link href={`/gifts/${p.slug}`} className={`zoom-slow relative block aspect-[4/5] bg-sand ${focusRing}`}>
                  <PhotoBox src={p.photo_url} label={p.title} className="absolute inset-0 h-full" loading="lazy" sizes="(min-width: 1024px) 33vw, 100vw" />
                </Link>
                <div className="flex grow flex-col gap-3">
                  <div className="text-[11px] font-semibold text-gold">
                    <TierBadge tier={p.tier} withTagline={false} />
                  </div>
                  <h3 className="m-0 font-serif text-[28px] leading-[1.1] font-medium">
                    <Link href={`/gifts/${p.slug}`} className="text-ink no-underline hover:text-forest">{p.title}</Link>
                  </h3>
                  <div className="text-[13px] text-muted">
                    {p.city} · From {formatUSD(p.price_cents)}
                  </div>
                  <p className="m-0 grow border-l border-gold-light pl-4 font-serif text-[20px] leading-[1.4] text-ink italic">
                    &ldquo;{p.reason}&rdquo;
                  </p>
                  <Link href={`/start?item=${p.slug}`} className="btn-outline mt-2 w-full">
                    Start a group gift
                  </Link>
                </div>
              </article>
            ))}
          </div>
          <p className="m-0 text-[13px] text-muted">
            None of these feel right? Change an answer above, or{" "}
            <Link href="/gifts" className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink">browse the whole collection</Link>.
          </p>
        </section>
      )}
    </div>
  );
}
