"use client";

import { useActionState } from "react";
import { updateProfile, type FormState } from "./actions";
import { MONTHS } from "@/lib/social";

const inputCls = "w-full rounded-[4px] border border-line bg-white px-4 py-3 text-base text-ink transition-colors focus:border-forest focus:ring-2 focus:ring-forest/15 focus:outline-none";
const labelCls = "label-caps text-gold";

type Props = { handle: string; bio: string; city: string; birthMonth: number | null; birthDay: number | null; profilePublic: boolean };

export default function EditProfileForm(p: Props) {
  const [state, action, pending] = useActionState<FormState, FormData>(updateProfile, {});
  return (
    <form action={action} className="flex flex-col gap-6 border border-line bg-white p-6 md:p-8">
      <label className="flex flex-col gap-2">
        <span className={labelCls}>Handle</span>
        <span className="flex items-center rounded-[4px] border border-line bg-white transition-colors focus-within:border-forest focus-within:ring-2 focus-within:ring-forest/15">
          <span className="pl-4 text-muted">@</span>
          <input name="handle" required minLength={3} maxLength={24} pattern="[a-z0-9_]{3,24}" defaultValue={p.handle} autoCapitalize="none" autoCorrect="off" spellCheck={false} className="w-full border-0 bg-transparent px-1 py-3 text-base text-ink focus:outline-none" />
        </span>
        <span className="text-xs text-muted">Lowercase letters, numbers and _. Your page: /u/{p.handle}</span>
      </label>

      <label className="flex flex-col gap-2">
        <span className={labelCls}>Bio</span>
        <textarea name="bio" maxLength={280} rows={3} defaultValue={p.bio} placeholder="Champagne, long lunches and spa days." className={inputCls} />
      </label>

      <label className="flex flex-col gap-2">
        <span className={labelCls}>City</span>
        <input name="city" maxLength={80} defaultValue={p.city} placeholder="Buenos Aires" className={inputCls} />
      </label>

      <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
        <legend className={`${labelCls} mb-2`}>Birthday</legend>
        <div className="flex gap-3">
          <select name="birth_month" defaultValue={p.birthMonth ?? ""} aria-label="Birthday month" className={inputCls}>
            <option value="">Month</option>
            {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
          </select>
          <select name="birth_day" defaultValue={p.birthDay ?? ""} aria-label="Birthday day" className={`${inputCls} max-w-[120px]`}>
            <option value="">Day</option>
            {Array.from({ length: 31 }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}
          </select>
        </div>
        <span className="text-xs text-muted">Month and day only, never the year. Friends can ask for a reminder two weeks before.</span>
      </fieldset>

      <label className="flex cursor-pointer items-start justify-between gap-4 border-t border-line pt-5">
        <span className="flex flex-col gap-1">
          <span className="text-base">Public profile</span>
          <span className="text-sm text-muted">Anyone with your link sees your name, birthday, wishlist and public Moments. Turn off to hide your page.</span>
        </span>
        <span className="relative mt-1 inline-flex shrink-0">
          <input type="checkbox" name="profile_public" defaultChecked={p.profilePublic} className="peer sr-only" />
          <span className="h-7 w-12 rounded-full border border-line bg-sand transition-colors peer-checked:border-forest peer-checked:bg-forest peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-forest" />
          <span className="pointer-events-none absolute top-1 left-1 h-5 w-5 rounded-full bg-white shadow transition-transform peer-checked:translate-x-5" />
        </span>
      </label>

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={pending} className="btn-primary cursor-pointer border-0 disabled:cursor-wait disabled:opacity-60">
          {pending ? "Saving…" : "Save profile"}
        </button>
        {state.error && <p className="m-0 text-sm text-red-800" role="alert">{state.error}</p>}
        {state.ok && <p className="m-0 text-sm text-forest" role="status">{state.ok}</p>}
      </div>
    </form>
  );
}
