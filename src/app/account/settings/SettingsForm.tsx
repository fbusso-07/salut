"use client";

import { useActionState } from "react";
import { updateSettings, type SettingsState } from "./actions";

const inputCls =
  "w-full rounded-[4px] border border-line bg-white px-4 py-3 text-base text-ink transition-colors focus:border-forest focus:ring-2 focus:ring-forest/15 focus:outline-none";

// One grouped block: label-caps title above a white card with hairline rows (like a phone's settings app)
function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="m-0 flex min-w-0 flex-col gap-3 border-0 p-0">
      <legend className="mb-3 p-0 label-caps text-gold">{title}</legend>
      <div className="flex flex-col divide-y divide-line border border-line bg-white">{children}</div>
    </fieldset>
  );
}

export default function SettingsForm({ fullName, email, notifyEmails }: { fullName: string; email: string; notifyEmails: boolean }) {
  const [state, action, pending] = useActionState<SettingsState, FormData>(updateSettings, {});
  return (
    <form action={action} className="flex flex-col gap-10">
      <Group title="Profile">
        <label className="flex flex-col gap-2 p-5 md:p-6">
          <span className="text-[15px] font-medium">Display name</span>
          <input name="full_name" required maxLength={80} defaultValue={fullName} autoComplete="name" className={inputCls} />
          <span className="text-[13px] text-muted">Shown to friends on the gifts you organize.</span>
        </label>
      </Group>

      <Group title="Sign-in">
        <div className="flex flex-col gap-1 p-5 md:flex-row md:items-center md:justify-between md:gap-6 md:p-6">
          <span className="flex flex-col gap-1">
            <span className="text-[15px] font-medium">Google account</span>
            <span className="text-[13px] text-muted">You sign in with this Google account. It can&apos;t be changed here.</span>
          </span>
          <span className="mt-2 text-[15px] break-all text-ink md:mt-0 md:text-right">{email}</span>
        </div>
      </Group>

      <Group title="Notifications">
        <label className="flex cursor-pointer items-center justify-between gap-5 p-5 md:p-6">
          <span className="flex flex-col gap-1">
            <span className="text-[15px] font-medium">Email me about my gifts</span>
            <span className="text-[13px] leading-relaxed text-muted">When a gift is funded, when the surprise wasn&apos;t opened, or when something needs your attention.</span>
          </span>
          <span className="relative inline-flex shrink-0">
            <input type="checkbox" name="notify_emails" defaultChecked={notifyEmails} className="peer sr-only" />
            <span className="h-8 w-[52px] rounded-full border border-line bg-sand transition-colors peer-checked:border-forest peer-checked:bg-forest peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-forest" />
            <span className="pointer-events-none absolute top-1 left-1 h-6 w-6 rounded-full bg-white shadow-[0_1px_3px_rgba(20,20,20,0.25)] transition-transform peer-checked:translate-x-5" />
          </span>
        </label>
      </Group>

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={pending} className="btn-primary cursor-pointer border-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:cursor-wait disabled:opacity-60">
          {pending ? "Saving…" : "Save changes"}
        </button>
        {state.error && <p className="m-0 text-[14px] text-red-800" role="alert">{state.error}</p>}
        {state.ok && <p className="m-0 text-[14px] text-forest" role="status">{state.ok}</p>}
      </div>
    </form>
  );
}
