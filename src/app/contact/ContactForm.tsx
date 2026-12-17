"use client";

import { useActionState } from "react";
import { sendContact, type ContactState } from "./actions";

const input = "min-h-12 w-full rounded-[14px] border border-line bg-white px-4 text-[15px] outline-none focus:border-forest aria-[invalid=true]:border-red-800";
const TOPICS = [
  ["gift", "A gift"],
  ["teams", "Teams & invoices"],
  ["venue", "Venues"],
  ["other", "Something else"],
] as const;

export default function ContactForm({ topic }: { topic: string }) {
  const [state, action, pending] = useActionState<ContactState, FormData>(sendContact, null);
  const e = state?.errors ?? {};
  const err = (k: string) => (e[k] ? { "aria-invalid": true, "aria-describedby": `${k}-error` } : {});
  const start = TOPICS.some(([v]) => v === topic) ? topic : "gift";

  if (state?.done) {
    return (
      <div role="status" className="flex flex-col items-start gap-3 py-6">
        <div className="label-caps text-gold">Message sent</div>
        <p className="m-0 font-serif text-[30px] leading-[1.1]">Merci. We&apos;ll write back.</p>
        <p className="m-0 max-w-[440px] text-[15px] leading-relaxed text-muted">{state.message}</p>
      </div>
    );
  }

  return (
    <form action={action} className="flex flex-col gap-5" noValidate>
      <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
        <legend className="mb-2 p-0 text-[14px] font-medium">What is it about?</legend>
        <div className="flex flex-wrap gap-2">
          {TOPICS.map(([value, label]) => (
            <label key={value} className="cursor-pointer">
              <input type="radio" name="topic" value={value} defaultChecked={value === start} className="peer sr-only" />
              <span className="inline-flex min-h-11 items-center rounded-full border border-line bg-white px-5 text-[14px] transition-colors peer-checked:border-forest peer-checked:bg-forest peer-checked:text-ivory peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-forest">
                {label}
              </span>
            </label>
          ))}
        </div>
        {e.topic && <p className="m-0 text-[13px] text-red-800">{e.topic}</p>}
      </fieldset>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <label htmlFor="name" className="text-[14px] font-medium">Your name</label>
          <input id="name" name="name" required maxLength={120} autoComplete="name" className={input} {...err("name")} />
          {e.name && <p id="name-error" className="m-0 text-[13px] text-red-800">{e.name}</p>}
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="email" className="text-[14px] font-medium">Email</label>
          <input id="email" name="email" type="email" required maxLength={200} autoComplete="email" className={input} {...err("email")} />
          {e.email && <p id="email-error" className="m-0 text-[13px] text-red-800">{e.email}</p>}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="message" className="text-[14px] font-medium">
          Message <span className="font-normal text-muted">· if it&apos;s about a gift, add its link</span>
        </label>
        <textarea id="message" name="message" required minLength={5} maxLength={2000} rows={5} className={`${input} py-3 leading-relaxed`} {...err("message")} />
        {e.message && <p id="message-error" className="m-0 text-[13px] text-red-800">{e.message}</p>}
      </div>

      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="company_url">Leave this empty</label>
        <input id="company_url" name="company_url" tabIndex={-1} autoComplete="off" />
      </div>

      {state && !state.done && <p role="alert" className="m-0 text-[14px] text-red-800">{state.message}</p>}
      <div>
        <button type="submit" disabled={pending} className="btn-primary disabled:opacity-60">{pending ? "Sending…" : "Send message"}</button>
      </div>
    </form>
  );
}
