"use client";

import Link from "next/link";
import { useActionState, useId, useState } from "react";
import { createGift, type StartState } from "./actions";
import PhotoBox from "@/components/PhotoBox";
import TierBadge from "@/components/TierBadge";
import { canChoosePeople, clampGuests, formatUSD, peopleLabel, priceForGuests, TIER_LABEL, type Sizable, type Tier } from "@/lib/catalog";

type Option = Sizable & { id: string; title: string; city: string; tier: Tier; slug?: string; photo_url?: string | null };

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest";
const inputCls = `h-12 w-full rounded-[2px] border border-line bg-white px-4 text-[16px] text-ink placeholder:text-muted/60 focus:border-forest focus:outline-none ${focusRing}`;
const labelCls = "flex min-w-0 flex-col gap-2 text-[13px] font-medium text-ink";
const helpCls = "text-[13px] font-normal leading-snug text-muted";
const roundBtn = `inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-ink bg-transparent text-[20px] leading-none text-ink transition-colors hover:bg-ink hover:text-ivory disabled:cursor-default disabled:border-line disabled:text-line disabled:hover:bg-transparent ${focusRing}`;

// One numbered section: number + title on the left (desktop), fields on the right, hairline above
function Section({ n, title, hint, children }: { n: string; title: string; hint?: React.ReactNode; children: React.ReactNode }) {
  const id = useId();
  return (
    <section
      aria-labelledby={id}
      className="grid min-w-0 grid-cols-1 gap-5 border-t border-line pt-8 md:grid-cols-[minmax(0,200px)_minmax(0,1fr)] md:gap-10 md:pt-10"
    >
      <div className="flex flex-col gap-2">
        <span aria-hidden="true" className="font-serif text-[22px] leading-none text-gold">{n}</span>
        <h2 id={id} className="m-0 font-serif text-[28px] leading-[1.1] font-medium">{title}</h2>
        {hint && <p className="m-0 text-[14px] leading-snug text-muted">{hint}</p>}
      </div>
      <div className="flex min-w-0 flex-col gap-5">{children}</div>
    </section>
  );
}

export default function StartForm({
  main,
  alternatives,
  defaultDeadline,
  today,
  maxDeadline,
  defaultPeople = 10,
  defaultOccasion = "Birthday",
}: {
  main: Option;
  alternatives: Option[];
  defaultDeadline: string;
  today: string;
  maxDeadline: string;
  defaultPeople?: number;
  defaultOccasion?: string;
}) {
  const [state, action, pending] = useActionState<StartState, FormData>(createGift, {});
  const [recipient, setRecipient] = useState("");
  const [mode, setMode] = useState<"for_recipient" | "all_together">("for_recipient");
  // "We all go together" only makes sense for an experience that fits a group
  // Steps are numbered 01, 02… with no gap when the "experience" step is hidden for a piece to keep
  const stepNo = (n: number) => String(main.kind === "experience" ? n : n - 1).padStart(2, "0");
  const groupCanGo = main.kind === "experience" && (main.max_guests ?? main.guests) >= 3;
  const [people, setPeople] = useState(defaultPeople);
  const [extra, setExtra] = useState<string[]>([]);
  const [occasion, setOccasion] = useState(defaultOccasion);
  const [guests, setGuests] = useState(main.guests);
  const [email, setEmail] = useState("");
  const [email2, setEmail2] = useState("");
  const [handDeliver, setHandDeliver] = useState(false);

  const name = recipient.trim() || "them";
  const total = priceForGuests(main, guests);
  // Vote options priced for the same number of people, within ±20% of the main gift
  const priced = alternatives
    .map((a) => ({ ...a, n: clampGuests(a, guests), total: priceForGuests(a, guests) }))
    .filter((a) => a.total >= total * 0.8 && a.total <= total * 1.2);
  const chosenExtra = extra.filter((id) => priced.some((a) => a.id === id));
  // The goal covers whichever option wins (the server computes the same, from the database)
  const goal = Math.max(total, ...priced.filter((a) => chosenExtra.includes(a.id)).map((a) => a.total));
  const each = Math.ceil(goal / Math.max(people || 0, 1) / 100) * 100;
  const emailsDiffer = email2 !== "" && email.trim().toLowerCase() !== email2.trim().toLowerCase();

  function toggleExtra(id: string) {
    setExtra((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : cur.length < 2 ? [...cur, id] : cur));
  }
  const stepPeople = (d: number) => setPeople((p) => Math.min(100, Math.max(2, (Number.isFinite(p) ? p : 10) + d)));

  const submit = () => (
    <button type="submit" disabled={pending} className={`btn-primary w-full cursor-pointer border-0 disabled:cursor-wait disabled:opacity-70 ${focusRing}`}>
      {pending ? "Creating…" : "Create the group gift"}
    </button>
  );

  return (
    <form action={action} className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-16">
      <input type="hidden" name="options" value={main.id} />
      {chosenExtra.map((id) => <input key={id} type="hidden" name="options" value={id} />)}
      <input type="hidden" name="guests" value={guests} />

      {/* Summary: the gift, the goal and the amount each. Sticky on desktop; first on phones. */}
      <aside className="flex flex-col self-start border border-line bg-white lg:sticky lg:top-28 lg:col-start-2 lg:row-start-1">
        <div className="flex gap-4 p-5 lg:flex-col lg:gap-0 lg:p-0">
          <div className="relative aspect-square w-24 shrink-0 bg-sand lg:aspect-[3/2] lg:w-full">
            <PhotoBox src={main.photo_url ?? null} label={main.title} className="absolute inset-0 h-full" />
          </div>
          <div className="flex min-w-0 flex-col gap-1.5 lg:px-6 lg:pt-6">
            <div className="text-[10px] font-semibold text-gold lg:text-[11px]">
              <TierBadge tier={main.tier} withTagline={false} />
            </div>
            <div className="font-serif text-[24px] leading-[1.1] lg:text-[28px]">{main.title}</div>
            <div className="text-[13px] text-muted">{main.city}</div>
            <Link href={main.slug ? `/gifts/${main.slug}` : "/gifts"} className="label-caps mt-1 self-start text-[10px] text-muted underline decoration-line underline-offset-4 hover:text-ink">
              Change gift
            </Link>
          </div>
        </div>

        <dl className="m-0 grid grid-cols-2 border-t border-line">
          <div className="flex flex-col gap-1.5 p-5 lg:px-6">
            <dt className="label-caps text-[10px] text-muted">Goal</dt>
            <dd className="m-0 font-serif text-[28px] leading-none" aria-live="polite">{formatUSD(goal)}</dd>
            <dd className="m-0 text-[12px] text-muted">
              {main.kind === "experience" ? `For ${peopleLabel(guests)}, all-inclusive` : "All-inclusive"}
            </dd>
          </div>
          <div className="flex flex-col gap-1.5 border-l border-line p-5 lg:px-6">
            <dt className="label-caps text-[10px] text-muted">About, each</dt>
            <dd className="m-0 font-serif text-[28px] leading-none text-forest" aria-live="polite">{formatUSD(each)}</dd>
            <dd className="m-0 text-[12px] text-muted">If {people >= 2 ? people : 2} friends chip in</dd>
          </div>
        </dl>
        {chosenExtra.length > 0 && (
          <p className="m-0 border-t border-line px-5 py-4 text-[12px] leading-snug text-muted lg:px-6">
            The goal covers whichever option wins the vote.
          </p>
        )}
        <div className="hidden flex-col gap-3 border-t border-line p-6 lg:flex">
          {state.error && (
            <p className="m-0 border-l-2 border-gold pl-4 text-[14px] text-ink" role="alert">
              {state.error}
            </p>
          )}
          {submit()}
          <p className="m-0 text-center text-[12px] text-muted">Next: you get one link to share with the group.</p>
        </div>
      </aside>

      <div className="flex min-w-0 flex-col gap-10 md:gap-12 lg:col-start-1 lg:row-start-1">
        <Section n="01" title="The person">
          <label className={labelCls}>
            Who is the gift for?
            <input name="recipient" required maxLength={60} placeholder="Sofía" autoComplete="off" className={inputCls} value={recipient} onChange={(e) => setRecipient(e.target.value)} />
          </label>
          <label className={labelCls}>
            Occasion
            <select name={occasion === "other" ? undefined : "occasion"} className={`${inputCls} cursor-pointer`} value={occasion} onChange={(e) => setOccasion(e.target.value)}>
              <option>Birthday</option>
              <option>Wedding</option>
              <option>Anniversary</option>
              <option>Farewell</option>
              <option>Baby shower</option>
              <option>Thank you</option>
              <option>Team gift</option>
              <option>Graduation</option>
              <option>Just because</option>
              <option value="other">Other (write your own)</option>
            </select>
          </label>
          {occasion === "other" && (
            <label className={labelCls}>
              Your occasion
              <input name="occasion" required maxLength={40} placeholder="e.g. New job, Baby shower, Retirement" className={inputCls} autoFocus />
            </label>
          )}
        </Section>

        {/* A piece to keep has no "who's going" or people: only experiences show this step */}
        {main.kind !== "experience" && <input type="hidden" name="mode" value="for_recipient" />}
        {main.kind === "experience" && (
        <Section n="02" title="The experience">
          {groupCanGo ? (
          <fieldset className="m-0 flex min-w-0 flex-col gap-3 border-0 p-0">
            <legend className="mb-2 p-0 text-[13px] font-medium">Who&apos;s going?</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {([
                ["for_recipient", `A gift for ${name}`, `${name === "them" ? "They enjoy" : `${name} enjoys`} it${(main.max_guests ?? main.guests) > 1 ? ", with someone they choose" : ""}.`],
                ["all_together", "We all go together", "The group shares the experience."],
              ] as const).map(([value, title, text]) => (
                <label
                  key={value}
                  className={`flex min-h-11 cursor-pointer gap-3 border p-4 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-forest ${
                    mode === value ? "border-forest bg-white shadow-[inset_0_0_0_1px_var(--color-forest)]" : "border-line bg-white hover:border-ink"
                  }`}
                >
                  <input type="radio" name="mode" value={value} checked={mode === value} onChange={() => setMode(value)} className="mt-1 h-4 w-4 shrink-0 accent-forest" />
                  <span className="flex flex-col gap-1">
                    <span className="text-[15px] font-medium">{title}</span>
                    <span className="text-[13px] leading-snug text-muted">{text}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          ) : (
            <input type="hidden" name="mode" value="for_recipient" />
          )}

          {canChoosePeople(main) && (
            <div className="flex flex-col gap-3">
              <span className="text-[13px] font-medium" id="guests-label">How many people will enjoy it?</span>
              <div className="flex flex-wrap items-center justify-between gap-4 border border-line bg-white px-4 py-3" role="group" aria-labelledby="guests-label">
                <div className="flex items-center gap-4">
                  <button type="button" aria-label="One person less" disabled={guests <= main.min_guests} onClick={() => setGuests(clampGuests(main, guests - 1))} className={roundBtn}>−</button>
                  <span className="w-10 text-center font-serif text-[34px] leading-none" aria-live="polite">{guests}</span>
                  <button type="button" aria-label="One person more" disabled={guests >= (main.max_guests ?? main.guests)} onClick={() => setGuests(clampGuests(main, guests + 1))} className={roundBtn}>+</button>
                </div>
                <span className="text-[14px] text-muted">
                  Total for {peopleLabel(guests)}: <b className="font-medium text-ink">{formatUSD(total)}</b>
                </span>
              </div>
              <span className={helpCls}>
                From {main.min_guests} to {main.max_guests ?? main.guests} people. {name === "them" ? "The recipient" : name} can still change it later.
              </span>
            </div>
          )}
        </Section>
        )}

        <Section n={stepNo(3)} title="The group">
          <div className="grid gap-6 sm:grid-cols-2">
            <div className={labelCls}>
              <label htmlFor="people">How many friends will chip in?</label>
              <div className="flex items-center gap-3">
                <button type="button" aria-label="One friend less" disabled={people <= 2} onClick={() => stepPeople(-1)} className={roundBtn}>−</button>
                <input
                  id="people"
                  name="people"
                  type="number"
                  inputMode="numeric"
                  min={2}
                  max={100}
                  required
                  className={`${inputCls} min-w-0 text-center font-serif text-[24px]`}
                  value={Number.isFinite(people) ? people : ""}
                  onChange={(e) => setPeople(Number(e.target.value))}
                />
                <button type="button" aria-label="One friend more" disabled={people >= 100} onClick={() => stepPeople(1)} className={roundBtn}>+</button>
              </div>
              <span className={helpCls}>About {formatUSD(each)} each. Anyone can give more or less.</span>
            </div>
            <label className={labelCls}>
              Collect until
              <input name="deadline" type="date" required min={today} max={maxDeadline} defaultValue={defaultDeadline} className={inputCls} />
              <span className={helpCls}>Up to 60 days. Salut sends the reminders, not you.</span>
            </label>
          </div>
        </Section>

        <Section
          n={stepNo(4)}
          title="The surprise"
          hint={handDeliver ? <>When everyone has paid, you get {name === "them" ? "their" : `${name}'s`} link and a card to print or send.</> : <>When everyone has paid, Salut sends the surprise straight to {name}, on the day you choose.</>}
        >
          <label className="flex cursor-pointer items-start gap-3 text-[15px]">
            <input
              type="checkbox"
              name="hand_deliver"
              value="1"
              checked={handDeliver}
              onChange={(e) => setHandDeliver(e.target.checked)}
              className="mt-1 h-4 w-4 shrink-0 accent-forest"
            />
            <span className="flex flex-col gap-1">
              <span className="font-medium">I don&apos;t know their email, I&apos;ll give them the link myself</span>
              <span className="text-[14px] text-muted">You get a link and a printable card with a QR code. {name === "them" ? "They type" : `${name} types`} their own email to open it, and you confirm it&apos;s really them.</span>
            </span>
          </label>
          {!handDeliver && (
            <>
          <p className="m-0 border-l-2 border-gold-light pl-4 text-[14px] leading-relaxed text-muted">
              To use it, {name} confirms a code sent to this email, so nobody else can take it.
            </p>
            <div className="grid gap-5 sm:grid-cols-2">
              <label className={labelCls}>
                {name === "them" ? "Their" : `${name}'s`} email
                <input name="recipient_email" type="email" required maxLength={120} placeholder="sofia@email.com" autoComplete="off" className={inputCls} value={email} onChange={(e) => setEmail(e.target.value)} />
              </label>
              <label className={labelCls}>
                Type it again
                <input
                  name="recipient_email_confirm"
                  type="email"
                  required
                  maxLength={120}
                  placeholder="sofia@email.com"
                  autoComplete="off"
                  aria-invalid={emailsDiffer || undefined}
                  className={`${inputCls} ${emailsDiffer ? "border-gold" : ""}`}
                  value={email2}
                  onChange={(e) => setEmail2(e.target.value)}
                  onPaste={(e) => e.preventDefault()}
                />
                {emailsDiffer && <span className="text-[13px] font-normal text-gold" role="alert">The two emails don&apos;t match.</span>}
              </label>
              <label className={labelCls}>
                Send it on <span className="font-normal text-muted">(optional)</span>
                <input name="reveal_on" type="date" min={today} className={inputCls} />
                <span className={helpCls}>Leave empty to send it as soon as the gift is complete.</span>
              </label>
            </div>
            </>
          )}
        </Section>

        {priced.length > 0 && (
          <Section
            n={stepNo(5)}
            title="Let friends vote"
            hint="Optional. Add up to 2 more options at a similar price. The most voted wins; a tie goes to you."
          >
            <fieldset className="m-0 flex min-w-0 flex-col gap-2 border-0 p-0">
              <legend className="sr-only">Vote options</legend>
              <div className="flex items-center justify-between gap-4 border border-forest bg-white px-4 py-4 shadow-[inset_0_0_0_1px_var(--color-forest)]">
                <span className="flex min-w-0 items-start gap-3">
                  <input type="checkbox" checked disabled aria-label="Your main gift is always an option" className="mt-1 h-4 w-4 shrink-0 accent-forest" />
                  <span className="flex min-w-0 flex-col gap-1">
                    <span className="label-caps text-[10px] text-gold">Your pick · Option 1</span>
                    <span className="text-[15px] font-medium">{main.title}</span>
                    <span className="text-[13px] text-muted">{main.city} · {TIER_LABEL[main.tier]}</span>
                  </span>
                </span>
                <span className="shrink-0 text-[14px]">{formatUSD(total)}</span>
              </div>
              {priced.map((a) => {
                const on = extra.includes(a.id);
                const full = !on && extra.length >= 2;
                return (
                  <label
                    key={a.id}
                    className={`flex items-center justify-between gap-4 border px-4 py-4 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-forest ${
                      on ? "border-forest bg-white shadow-[inset_0_0_0_1px_var(--color-forest)]" : "border-line bg-white"
                    } ${full ? "cursor-not-allowed opacity-60" : "cursor-pointer hover:border-ink"}`}
                  >
                    <span className="flex min-w-0 items-start gap-3">
                      <input type="checkbox" checked={on} disabled={full} onChange={() => toggleExtra(a.id)} className="mt-1 h-4 w-4 shrink-0 accent-forest" />
                      <span className="flex min-w-0 flex-col gap-1">
                        <span className="text-[15px] font-medium">{a.title}</span>
                        <span className="text-[13px] text-muted">{a.city} · {TIER_LABEL[a.tier]}</span>
                      </span>
                    </span>
                    <span className="shrink-0 text-right text-[14px]">
                      {formatUSD(a.total)}
                      {a.n !== guests && <span className="block text-[12px] text-muted">{peopleLabel(a.n)}</span>}
                    </span>
                  </label>
                );
              })}
              <p className="m-0 mt-1 text-[13px] text-muted">Friends vote with the same tap they pay.</p>
            </fieldset>
          </Section>
        )}

        <div className="flex flex-col gap-4 border-t border-line pt-8 md:pt-10 lg:hidden">
          {state.error && (
            <p className="m-0 border-l-2 border-gold pl-4 text-[15px] text-ink" role="alert">
              {state.error}
            </p>
          )}
          {submit()}
          <p className="m-0 text-center text-[12px] text-muted">Next: you get one link to share with the group.</p>
        </div>
      </div>
    </form>
  );
}
