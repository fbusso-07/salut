"use client";

import { useActionState } from "react";
import { applyAsVenue, type ApplyState } from "./actions";

const input = "min-h-12 w-full rounded-[14px] border bg-white px-4 text-[15px] outline-none focus:border-forest aria-[invalid=true]:border-red-800";

function Field({ id, label, hint, error, children }: { id: string; label: string; hint?: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-[14px] font-medium">
        {label}
        {hint && <span className="font-normal text-muted"> · {hint}</span>}
      </label>
      {children}
      {error && <p id={`${id}-error`} className="m-0 text-[13px] text-red-800">{error}</p>}
    </div>
  );
}

export default function ApplyForm({ defaultName, defaultEmail }: { defaultName: string; defaultEmail: string }) {
  const [state, action, pending] = useActionState<ApplyState, FormData>(applyAsVenue, null);
  const e = state?.errors ?? {};
  const err = (k: string) => (e[k] ? { "aria-invalid": true, "aria-describedby": `${k}-error` } : {});

  if (state?.done) {
    return (
      <div role="status" className="flex flex-col items-start gap-3 py-6">
        <div className="label-caps text-gold">Application sent</div>
        <p className="m-0 font-serif text-[30px] leading-[1.1]">Merci. We&apos;ll be in touch.</p>
        <p className="m-0 max-w-[440px] text-[15px] leading-relaxed text-muted">{state.message}</p>
      </div>
    );
  }

  return (
    <form action={action} className="flex flex-col gap-5" noValidate>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field id="venue_name" label="Venue name" error={e.venue_name}>
          <input id="venue_name" name="venue_name" required maxLength={120} autoComplete="organization" className={`${input} border-line`} {...err("venue_name")} />
        </Field>
        <Field id="city" label="City" error={e.city}>
          <input id="city" name="city" required maxLength={80} list="cities" autoComplete="address-level2" className={`${input} border-line`} {...err("city")} />
          <datalist id="cities">
            <option value="New York" />
            <option value="Buenos Aires" />
            <option value="Mendoza" />
          </datalist>
        </Field>
      </div>

      <fieldset className="m-0 flex flex-col gap-2 border-0 p-0" {...(e.kind ? { "aria-describedby": "kind-error" } : {})}>
        <legend className="mb-2 p-0 text-[14px] font-medium">What would you offer?</legend>
        <div className="flex flex-wrap gap-2">
          {[
            ["experience", "Experiences"],
            ["product", "Pieces to keep"],
            ["both", "Both"],
          ].map(([value, label], i) => (
            <label key={value} className="cursor-pointer">
              <input type="radio" name="kind" value={value} defaultChecked={i === 0} className="peer sr-only" />
              <span className="inline-flex min-h-11 items-center rounded-full border border-line bg-white px-5 text-[14px] transition-colors peer-checked:border-forest peer-checked:bg-forest peer-checked:text-ivory peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-forest">
                {label}
              </span>
            </label>
          ))}
        </div>
        {e.kind && <p id="kind-error" className="m-0 text-[13px] text-red-800">{e.kind}</p>}
      </fieldset>

      <Field id="offer" label="Tell us about it" hint="what guests get, price idea, group size" error={e.offer}>
        <textarea id="offer" name="offer" required minLength={10} maxLength={1500} rows={4} className={`${input} border-line py-3 leading-relaxed`} {...err("offer")} />
      </Field>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field id="contact_name" label="Your name" error={e.contact_name}>
          <input id="contact_name" name="contact_name" required maxLength={120} autoComplete="name" defaultValue={defaultName} className={`${input} border-line`} {...err("contact_name")} />
        </Field>
        <Field id="email" label="Work email" error={e.email}>
          <input id="email" name="email" type="email" required maxLength={200} autoComplete="email" defaultValue={defaultEmail} className={`${input} border-line`} {...err("email")} />
        </Field>
        <Field id="phone" label="Phone" hint="optional" error={e.phone}>
          <input id="phone" name="phone" type="tel" maxLength={40} autoComplete="tel" className={`${input} border-line`} {...err("phone")} />
        </Field>
        <Field id="website" label="Website or Instagram" hint="optional" error={e.website}>
          <input id="website" name="website" maxLength={300} autoComplete="url" className={`${input} border-line`} {...err("website")} />
        </Field>
      </div>

      {/* Honeypot: hidden from people, bots fill it */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="company_url">Leave this empty</label>
        <input id="company_url" name="company_url" tabIndex={-1} autoComplete="off" />
      </div>

      {state && !state.done && <p role="alert" className="m-0 text-[14px] text-red-800">{state.message}</p>}
      <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:gap-5">
        <button type="submit" disabled={pending} className="btn-primary disabled:opacity-60">{pending ? "Sending…" : "Send application"}</button>
        <p className="m-0 text-[13px] text-muted">Free to list. You only pay a commission when a gift is sold.</p>
      </div>
    </form>
  );
}
