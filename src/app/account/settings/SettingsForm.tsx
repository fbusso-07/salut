"use client";

import { useActionState } from "react";
import { updateSettings, type SettingsState } from "./actions";

const inputCls = "w-full rounded border border-line bg-white px-4 py-3 text-base text-ink focus:border-forest focus:outline-none";

export default function SettingsForm({ fullName, email, notifyEmails }: { fullName: string; email: string; notifyEmails: boolean }) {
  const [state, action, pending] = useActionState<SettingsState, FormData>(updateSettings, {});
  return (
    <form action={action} className="flex flex-col gap-6 border border-line bg-white p-6 md:p-8">
      <label className="flex flex-col gap-2">
        <span className="text-xs font-semibold tracking-[0.2em] text-gold">DISPLAY NAME</span>
        <input name="full_name" required maxLength={80} defaultValue={fullName} autoComplete="name" className={inputCls} />
        <span className="text-xs text-muted">Shown to friends on the gifts you organize.</span>
      </label>

      <div className="flex flex-col gap-2">
        <span className="text-xs font-semibold tracking-[0.2em] text-gold">GOOGLE EMAIL</span>
        <div className="rounded border border-line bg-sand px-4 py-3 text-base break-all text-muted">{email}</div>
        <span className="text-xs text-muted">You sign in with this Google account. It can&apos;t be changed here.</span>
      </div>

      <label className="flex cursor-pointer items-start justify-between gap-4 border-t border-line pt-6">
        <span className="flex flex-col gap-1">
          <span className="text-base">Email me about my gifts</span>
          <span className="text-sm text-muted">When a gift is funded, when the surprise wasn&apos;t opened, or when something needs your attention.</span>
        </span>
        <span className="relative mt-1 inline-flex shrink-0">
          <input type="checkbox" name="notify_emails" defaultChecked={notifyEmails} className="peer sr-only" />
          <span className="h-7 w-12 rounded-full border border-line bg-sand transition-colors peer-checked:border-forest peer-checked:bg-forest peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-forest" />
          <span className="pointer-events-none absolute top-1 left-1 h-5 w-5 rounded-full bg-white shadow transition-transform peer-checked:translate-x-5" />
        </span>
      </label>

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={pending} className="cursor-pointer rounded-full border-0 bg-forest px-7 py-3 text-sm text-ivory hover:bg-ink disabled:opacity-60">
          {pending ? "Saving…" : "Save changes"}
        </button>
        {state.error && <p className="m-0 text-sm text-red-800" role="alert">{state.error}</p>}
        {state.ok && <p className="m-0 text-sm text-forest" role="status">{state.ok}</p>}
      </div>
    </form>
  );
}
