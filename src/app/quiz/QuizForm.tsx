"use client";

import Link from "next/link";
import { useActionState, useEffect, useId, useRef, useState } from "react";
import { recommend, type QuizState } from "./actions";
import PhotoBox from "@/components/PhotoBox";
import TierBadge from "@/components/TierBadge";
import { CITIES, OCCASIONS, formatUSD } from "@/lib/catalog";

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

const STEPS = ["Occasion", "Who", "Loves", "Group", "Budget"] as const;

// One question per screen (like Typeform or Airbnb's flows). Every step stays in the form, hidden,
// so the final submit sends all the answers.
function Step({ active, title, hint, children }: { active: boolean; title: string; hint?: string; children: React.ReactNode }) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id} hidden={!active} className="quiz-step flex min-w-0 flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h2 id={id} tabIndex={-1} className="m-0 font-serif outline-none text-[34px] leading-[1.08] font-medium md:text-[44px]">{title}</h2>
        {hint && <p className="m-0 text-[15px] text-muted">{hint}</p>}
      </div>
      <div className="flex min-w-0 flex-col gap-4">{children}</div>
    </div>
  );
}

export default function QuizForm() {
  const [state, action, pending] = useActionState<QuizState, FormData>(recommend, {});
  const [step, setStep] = useState(0);
  const [occasion, setOccasion] = useState("birthday");
  const [name, setName] = useState("");
  const [loves, setLoves] = useState<string[]>([]);
  const [people, setPeople] = useState(10);
  const [budget, setBudget] = useState("mid");
  const [region, setRegion] = useState("new-york");
  const results = useRef<HTMLElement>(null);
  const top = useRef<HTMLDivElement>(null);
  const last = step === STEPS.length - 1;

  // Bring the suggestions into view when they arrive
  useEffect(() => {
    if (state.picks) results.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [state.picks]);

  function go(n: number) {
    setStep(n);
    // keep the question in view on phones, and move focus to it for screen readers
    requestAnimationFrame(() => {
      top.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      top.current?.querySelector<HTMLElement>(".quiz-step:not([hidden]) h2")?.focus();
    });
  }

  const startQuery = (slug: string) => `/start?item=${slug}&friends=${people}${occasion !== "other" ? `&occasion=${occasion}` : ""}`;

  return (
    <div className="flex flex-col gap-20 md:gap-28">
      <form
        action={action}
        className="mx-auto flex w-full max-w-[680px] flex-col gap-10"
        onKeyDown={(e) => {
          // Enter moves to the next question instead of sending the quiz early
          if (e.key === "Enter" && !last && (e.target as HTMLElement).tagName === "INPUT") {
            e.preventDefault();
            go(step + 1);
          }
        }}
      >
        {loves.map((l) => <input key={l} type="hidden" name="loves" value={l} />)}
        <input type="hidden" name="budget" value={budget} />
        <input type="hidden" name="region" value={region} />
        <input type="hidden" name="occasion" value={occasion} />
        <input type="hidden" name="people" value={people} />

        {/* Progress */}
        <div ref={top} className="flex scroll-mt-28 flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="label-caps text-gold">
              Question {step + 1} of {STEPS.length}
            </span>
            {step > 0 && (
              <button type="button" onClick={() => go(step - 1)} className={`label-caps inline-flex min-h-11 cursor-pointer items-center border-0 bg-transparent text-muted hover:text-ink ${focusRing}`}>
                ← Back
              </button>
            )}
          </div>
          <div className="h-[3px] overflow-hidden rounded-full bg-line" aria-hidden="true">
            <div className="h-full rounded-full bg-forest transition-[width] duration-500 motion-reduce:transition-none" style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
          </div>
        </div>

        <Step active={step === 0} title="What's the occasion?">
          <div className="flex flex-wrap gap-2">
            {[...OCCASIONS.map((o) => [o.id, o.id === "team" ? "Team gift" : o.label] as const), ["other", "Just because"] as const].map(([v, l]) => (
              <button
                type="button"
                key={v}
                aria-pressed={occasion === v}
                className={chip(occasion === v)}
                onClick={() => {
                  setOccasion(v);
                  go(1);
                }}
              >
                {l}
              </button>
            ))}
          </div>
        </Step>

        <Step active={step === 1} title="Who is it for?">
          <div className="grid gap-5 sm:grid-cols-2">
            <label className={fieldLabel}>
              Their name
              <input name="name" maxLength={40} placeholder="Sofía" autoComplete="off" className={inputCls} value={name} onChange={(e) => setName(e.target.value)} />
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

        <Step active={step === 2} title={name.trim() ? `What does ${name.trim()} love?` : "What do they love?"} hint="Pick as many as you like.">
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

        <Step active={step === 3} title="Who's chipping in?">
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <span className="text-[13px] font-medium" id="quiz-people">How many friends?</span>
              <div className="flex items-center gap-4" role="group" aria-labelledby="quiz-people">
                <button type="button" aria-label="One friend less" disabled={people <= 2} onClick={() => setPeople((n) => Math.max(2, n - 1))} className={`flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-line bg-white text-[20px] disabled:cursor-not-allowed disabled:opacity-35 ${focusRing}`}>
                  −
                </button>
                <output className="min-w-10 text-center font-serif text-[36px] leading-none tabular-nums" aria-live="polite">{people}</output>
                <button type="button" aria-label="One friend more" disabled={people >= 50} onClick={() => setPeople((n) => Math.min(50, n + 1))} className={`flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-line bg-white text-[20px] disabled:cursor-not-allowed disabled:opacity-35 ${focusRing}`}>
                  +
                </button>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <span className="text-[13px] font-medium" id="quiz-where">Where will they enjoy it?</span>
              <div className="flex flex-wrap gap-2" role="group" aria-labelledby="quiz-where">
                {CITIES.map(({ id: v, label: l }) => (
                  <button type="button" key={v} aria-pressed={region === v} className={chip(region === v)} onClick={() => setRegion(v)}>
                    {l}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Step>

        <Step active={step === 4} title="Budget per person" hint="What each friend would happily chip in.">
          <div className="flex flex-wrap gap-2">
            {BUDGETS.map(([v, l]) => (
              <button type="button" key={v} aria-pressed={budget === v} className={chip(budget === v)} onClick={() => setBudget(v)}>
                {l}
              </button>
            ))}
          </div>
        </Step>

        <div className="flex flex-col items-stretch gap-4 border-t border-line pt-8 sm:items-start">
          {last ? (
            <button key="submit" type="submit" disabled={pending} className={`btn-primary cursor-pointer border-0 disabled:cursor-wait disabled:opacity-70 ${focusRing}`}>
              {pending ? "Finding the perfect gift…" : "Show me 3 ideas"}
            </button>
          ) : (
            <button key="next" type="button" onClick={() => go(step + 1)} className={`btn-primary cursor-pointer border-0 ${focusRing}`}>
              {step === 0 ? "Next" : "Continue"}
            </button>
          )}
          <p className="m-0 text-[13px] text-muted">Suggestions by AI, chosen only from Salut&apos;s real collection.</p>
          {state.error && (
            <p className="m-0 border-l-2 border-gold pl-4 text-[15px] text-ink" role="alert">
              {state.error}
            </p>
          )}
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
                  <Link href={startQuery(p.slug)} className="btn-outline mt-2 w-full">
                    Start a group gift
                  </Link>
                </div>
              </article>
            ))}
          </div>
          <p className="m-0 text-[13px] text-muted">
            None of these feel right?{" "}
            <button type="button" onClick={() => go(0)} className="cursor-pointer border-0 bg-transparent p-0 text-ink underline decoration-line underline-offset-4 hover:decoration-ink">
              Change the answers
            </button>{" "}
            or{" "}
            <Link href="/gifts" className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink">browse the whole collection</Link>.
          </p>
        </section>
      )}
    </div>
  );
}
