"use client";

import { useActionState } from "react";
import CopyButton from "@/components/CopyButton";
import { createInvite, type InviteState } from "./actions";

const input = "min-h-12 w-full rounded-[14px] border border-line bg-white px-4 text-[15px] outline-none focus:border-forest";

export default function InviteForm() {
  const [state, action, pending] = useActionState<InviteState, FormData>(createInvite, null);
  const wa = state?.url
    ? `https://wa.me/?text=${encodeURIComponent(`Hi! I'd love to have ${state.venue} on Salut, where groups of friends chip in to gift experiences. It's free to join, you only pay when a gift is sold. Your personal invite: ${state.url}`)}`
    : null;
  return (
    <div className="flex flex-col gap-5">
      <form action={action} className="grid grid-cols-1 gap-4 sm:grid-cols-[1.4fr_1fr_auto_auto] sm:items-end">
        <label className="flex flex-col gap-2 text-[14px] font-medium">
          Venue
          <input name="venue_name" required maxLength={120} placeholder="e.g. Don Julio" className={input} />
        </label>
        <label className="flex flex-col gap-2 text-[14px] font-medium">
          City
          <input name="city" required maxLength={80} list="admin-cities" placeholder="Buenos Aires" className={input} />
          <datalist id="admin-cities">
            <option value="New York" />
            <option value="Buenos Aires" />
            <option value="Mendoza" />
          </datalist>
        </label>
        <label className="flex flex-col gap-2 text-[14px] font-medium">
          Country
          <select name="country" defaultValue="auto" className={input}>
            <option value="auto">Auto</option>
            <option value="US">US</option>
            <option value="AR">AR</option>
          </select>
        </label>
        <button type="submit" disabled={pending} className="btn-primary disabled:opacity-60">{pending ? "Creating…" : "Create invite link"}</button>
      </form>
      {state && (
        <div role="status" className={`flex flex-col gap-3 rounded-[18px] p-5 ${state.ok ? "bg-sand" : "text-red-800"}`}>
          <p className="m-0 text-[14px]">{state.message}</p>
          {state.url && (
            <>
              <code className="break-all text-[13px]">{state.url}</code>
              <div className="flex flex-wrap gap-3">
                <CopyButton text={state.url} label="Copy link" />
                {wa && (
                  <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-primary">Send on WhatsApp</a>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
