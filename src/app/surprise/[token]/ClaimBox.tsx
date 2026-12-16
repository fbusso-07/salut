"use client";

import { useActionState, useState, useTransition } from "react";
import { sendClaimCode, verifyClaimCode, type ActionState } from "./actions";

// Step 1: "This is me" -> Salut emails a 6-digit code. Step 2: type it -> this phone owns the gift.
export default function ClaimBox({ token, name, masked, claimedElsewhere }: { token: string; name: string; masked: string | null; claimedElsewhere: boolean }) {
  const [sent, setSent] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [sending, startSending] = useTransition();
  const [state, verify, verifying] = useActionState<ActionState, FormData>(verifyClaimCode, {});
  const first = name.split(" ")[0];

  function send() {
    setSendError(null);
    startSending(async () => {
      const r = await sendClaimCode(token);
      if (r.error) setSendError(r.error);
      else setSent(true);
    });
  }

  if (!masked) {
    return <p className="m-0 border-t border-line pt-4 text-sm text-muted">To claim it, the organizer needs to add your email in their Salut panel. Ask them!</p>;
  }

  return (
    <div className="flex flex-col gap-3 border-t border-line pt-4">
      <p className="m-0 text-sm text-muted">
        {claimedElsewhere
          ? `🔒 This gift was claimed on another phone. If that was you, confirm with a code to use it on this phone.`
          : `Are you ${first}? Confirm it's you to see your code, book your date and download your ticket.`}
      </p>
      {!sent ? (
        <button type="button" onClick={send} disabled={sending} className="w-fit cursor-pointer rounded-full border-0 bg-forest px-6 py-3 text-ivory hover:bg-ink disabled:opacity-60">
          {sending ? "Sending…" : `This is me · Send my code to ${masked}`}
        </button>
      ) : (
        <form action={verify} className="flex flex-col gap-2">
          <input type="hidden" name="token" value={token} />
          <label className="flex flex-col gap-2 text-sm font-medium">
            We sent a 6-digit code to {masked}
            <input name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} required placeholder="123456" className="w-[180px] rounded border border-line bg-white px-4 py-3 text-center font-mono text-[22px] tracking-[0.3em]" />
          </label>
          <div className="flex flex-wrap items-center gap-4">
            <button type="submit" disabled={verifying} className="cursor-pointer rounded-full border-0 bg-forest px-6 py-3 text-ivory hover:bg-ink disabled:opacity-60">{verifying ? "Checking…" : "Claim my gift"}</button>
            <button type="button" onClick={send} className="cursor-pointer border-0 bg-transparent p-0 text-sm text-muted underline">Send it again</button>
          </div>
        </form>
      )}
      {(sendError || state.error) && <p className="m-0 text-sm text-red-800" role="alert">{sendError ?? state.error}</p>}
      <p className="m-0 text-xs text-muted">Only {first} can claim it: the code goes to their own email.</p>
    </div>
  );
}
