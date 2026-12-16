"use client";

import { useActionState, useState } from "react";
import { createGift, type StartState } from "./actions";
import { canChoosePeople, clampGuests, formatUSD, peopleLabel, priceForGuests, TIER_LABEL, type Sizable, type Tier } from "@/lib/catalog";

type Option = Sizable & { id: string; title: string; city: string; tier: Tier };

const inputCls = "w-full rounded border border-line bg-white px-4 py-3 text-base text-ink focus:border-forest focus:outline-none";
const labelCls = "flex flex-col gap-2 text-sm font-medium";

export default function StartForm({ main, alternatives, defaultDeadline }: { main: Option; alternatives: Option[]; defaultDeadline: string }) {
  const [state, action, pending] = useActionState<StartState, FormData>(createGift, {});
  const [recipient, setRecipient] = useState("");
  const [mode, setMode] = useState<"for_recipient" | "all_together">("for_recipient");
  const [people, setPeople] = useState(10);
  const [extra, setExtra] = useState<string[]>([]);
  const [occasion, setOccasion] = useState("Birthday");
  const [guests, setGuests] = useState(main.guests);
  const [email, setEmail] = useState("");
  const [email2, setEmail2] = useState("");

  const name = recipient.trim() || "them";
  const total = priceForGuests(main, guests);
  const each = Math.ceil(total / Math.max(people, 1) / 100) * 100;
  // Vote options priced for the same number of people, within ±20% of the main gift
  const priced = alternatives
    .map((a) => ({ ...a, n: clampGuests(a, guests), total: priceForGuests(a, guests) }))
    .filter((a) => a.total >= total * 0.8 && a.total <= total * 1.2);
  const chosenExtra = extra.filter((id) => priced.some((a) => a.id === id));

  function toggleExtra(id: string) {
    setExtra((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : cur.length < 2 ? [...cur, id] : cur));
  }

  return (
    <form action={action} className="flex flex-col gap-7">
      <input type="hidden" name="options" value={main.id} />
      {chosenExtra.map((id) => <input key={id} type="hidden" name="options" value={id} />)}
      <input type="hidden" name="guests" value={guests} />

      <label className={labelCls}>
        Who is the gift for?
        <input name="recipient" required maxLength={60} placeholder="Sofía" className={inputCls} value={recipient} onChange={(e) => setRecipient(e.target.value)} />
      </label>

      <label className={labelCls}>
        Occasion
        <select name={occasion === "other" ? undefined : "occasion"} className={inputCls} value={occasion} onChange={(e) => setOccasion(e.target.value)}>
          <option>Birthday</option>
          <option>Anniversary</option>
          <option>Graduation</option>
          <option>Wedding</option>
          <option>Farewell</option>
          <option>Just because</option>
          <option value="other">Other (write your own)</option>
        </select>
        {occasion === "other" && (
          <input name="occasion" required maxLength={40} placeholder="e.g. New job, Baby shower, Retirement" className={inputCls} autoFocus />
        )}
      </label>

      <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
        <legend className="mb-2 text-sm font-medium">Who&apos;s going?</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {([
            ["for_recipient", `A gift for ${name}`, `${name} enjoys it (with someone they choose).`],
            ["all_together", "We all go together", "The group shares the experience."],
          ] as const).map(([value, title, text]) => (
            <label key={value} className={`flex cursor-pointer flex-col gap-1 rounded border p-4 ${mode === value ? "border-forest bg-forest/5" : "border-line bg-white"}`}>
              <span className="flex items-center gap-2 font-medium">
                <input type="radio" name="mode" value={value} checked={mode === value} onChange={() => setMode(value)} />
                {title}
              </span>
              <span className="text-sm text-muted">{text}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {canChoosePeople(main) && (
        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium">How many people will enjoy it?</span>
          <div className="flex flex-wrap items-center gap-4 rounded border border-line bg-white px-4 py-3">
            <div className="flex items-center gap-3">
              <button type="button" aria-label="One person less" disabled={guests <= main.min_guests} onClick={() => setGuests(clampGuests(main, guests - 1))} className="h-10 w-10 cursor-pointer rounded-full border border-ink bg-transparent text-xl disabled:cursor-default disabled:opacity-30">−</button>
              <span className="w-10 text-center font-serif text-[30px]" aria-live="polite">{guests}</span>
              <button type="button" aria-label="One person more" disabled={guests >= (main.max_guests ?? main.guests)} onClick={() => setGuests(clampGuests(main, guests + 1))} className="h-10 w-10 cursor-pointer rounded-full border border-ink bg-transparent text-xl disabled:cursor-default disabled:opacity-30">+</button>
            </div>
            <span className="text-sm">Total for {peopleLabel(guests)}: <b>{formatUSD(total)}</b></span>
          </div>
          <span className="text-xs text-muted">{name === "them" ? "The recipient" : name} can still change it later.</span>
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <label className={labelCls}>
          How many friends will chip in?
          <input name="people" type="number" min={2} max={100} required className={inputCls} value={people} onChange={(e) => setPeople(Number(e.target.value))} />
          <span className="text-xs font-normal text-muted">About {formatUSD(each)} each. Anyone can give more or less.</span>
        </label>
        <label className={labelCls}>
          Collect until
          <input name="deadline" type="date" required defaultValue={defaultDeadline} className={inputCls} />
          <span className="text-xs font-normal text-muted">Salut sends the reminders, not you.</span>
        </label>
      </div>

      <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
        <legend className="mb-1 text-sm font-medium">Where should Salut send the surprise?</legend>
        <p className="m-0 mb-1 text-sm text-muted">
          When everyone has paid, Salut sends the surprise straight to {name}, on the day you choose. To use it, {name} confirms a code sent to this email, so nobody else can take it.
        </p>
        <div className="grid gap-5 sm:grid-cols-2">
          <label className={labelCls}>
            {name === "them" ? "Their" : `${name}'s`} email
            <input name="recipient_email" type="email" required maxLength={120} placeholder="sofia@email.com" className={inputCls} value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label className={labelCls}>
            Type it again
            <input name="recipient_email_confirm" type="email" required maxLength={120} placeholder="sofia@email.com" className={inputCls} value={email2} onChange={(e) => setEmail2(e.target.value)} onPaste={(e) => e.preventDefault()} />
            {email2 && email.trim().toLowerCase() !== email2.trim().toLowerCase() && <span className="text-xs font-normal text-red-800">The two emails don&apos;t match.</span>}
          </label>
          <label className={labelCls}>
            Send it on
            <input name="reveal_on" type="date" className={inputCls} />
            <span className="text-xs font-normal text-muted">Empty = as soon as the gift is complete.</span>
          </label>
        </div>
      </fieldset>

      {priced.length > 0 && (
        <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
          <legend className="mb-1 text-sm font-medium">Let friends vote? <span className="font-normal text-muted">(optional: your pick + up to 2 more at a similar price, 3 in total)</span></legend>
          <p className="m-0 mb-2 text-sm text-muted">Friends vote with the same tap they pay. The most voted option wins; a tie goes to you.</p>
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-3 rounded border border-forest bg-forest/5 px-4 py-3">
              <span className="flex items-center gap-3">
                <input type="checkbox" checked disabled aria-label="Your main gift is always an option" />
                <span>
                  {main.title} <span className="text-sm text-muted">· {main.city} · {TIER_LABEL[main.tier]}</span>
                  <span className="ml-2 rounded-full bg-forest px-2 py-0.5 text-xs text-ivory">Your pick · option 1</span>
                </span>
              </span>
              <span className="text-sm">{formatUSD(total)}</span>
            </div>
            {priced.map((a) => (
              <label key={a.id} className={`flex cursor-pointer items-center justify-between gap-3 rounded border px-4 py-3 ${extra.includes(a.id) ? "border-forest bg-forest/5" : "border-line bg-white"}`}>
                <span className="flex items-center gap-3">
                  <input type="checkbox" checked={extra.includes(a.id)} onChange={() => toggleExtra(a.id)} />
                  <span>
                    {a.title} <span className="text-sm text-muted">· {a.city} · {TIER_LABEL[a.tier]}</span>
                  </span>
                </span>
                <span className="text-sm">{formatUSD(a.total)}{a.n !== guests && <span className="text-muted"> · {peopleLabel(a.n)}</span>}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      {state.error && <p className="m-0 text-red-800" role="alert">{state.error}</p>}

      <button type="submit" disabled={pending} className="cursor-pointer rounded-full border-0 bg-forest px-[30px] py-[18px] text-base font-medium text-ivory hover:bg-ink disabled:opacity-60">
        {pending ? "Creating…" : "Create the group gift"}
      </button>
    </form>
  );
}
