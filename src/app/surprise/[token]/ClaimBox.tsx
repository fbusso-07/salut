"use client";

import { useActionState, useState, useTransition } from "react";
import { proposeEmail, sendClaimCode, verifyClaimCode, type ActionState } from "./actions";

function LockIcon({ className = "" }: { className?: string }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" className={`shrink-0 ${className}`}>
      <rect x="5" y="10.5" width="14" height="10" rx="1.5" />
      <path d="M8 10.5V8a4 4 0 018 0v2.5" />
    </svg>
  );
}

function MailIcon({ className = "" }: { className?: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" className={`shrink-0 ${className}`}>
      <rect x="3.5" y="5.5" width="17" height="13" rx="1.5" />
      <path d="M4 7l8 6 8-6" />
    </svg>
  );
}

// Step 1: "Send my code" -> Salut emails a 6-digit code. Step 2: type it -> this phone owns the gift.
// With no email on file (the organizer gave the link by hand), step 1 asks for the recipient's own email,
// and after the code the gift waits for the organizer to confirm it's really them.
export default function ClaimBox({ token, name, masked: knownMasked, claimedElsewhere, pending = null }: { token: string; name: string; masked: string | null; claimedElsewhere: boolean; pending?: "mine" | "other" | null }) {
  const [typed, setTyped] = useState("");
  const [masked, setMasked] = useState(knownMasked);
  const askEmail = !knownMasked;
  const [sent, setSent] = useState(false);
  const [resent, setResent] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [sending, startSending] = useTransition();
  const [state, verify, verifying] = useActionState<ActionState, FormData>(verifyClaimCode, {});
  const first = name.split(" ")[0];
  const error = sendError ?? state.error ?? null;

  function send() {
    setSendError(null);
    setResent(false);
    const again = sent;
    startSending(async () => {
      const r = askEmail ? await proposeEmail(token, typed) : await sendClaimCode(token);
      if (r.error) setSendError(r.error);
      else {
        const m = (r as { masked?: string }).masked;
        if (m) setMasked(m);
        setSent(true);
        if (again) setResent(true);
      }
    });
  }

  if (pending) {
    return (
      <div className="flex flex-col gap-3 border border-line bg-white p-6 md:p-9" role="status">
        <div className="label-caps flex items-center gap-2 text-gold">
          <LockIcon className="text-gold" />
          {pending === "mine" ? "Almost there" : "Waiting for the organizer"}
        </div>
        <p className="m-0 font-serif text-[28px] leading-[1.15]">{pending === "mine" ? "Your email is confirmed" : "Someone is already claiming this gift"}</p>
        <p className="m-0 text-[15px] leading-relaxed text-muted">
          {pending === "mine"
            ? "The organizer just needs to confirm it's you. We'll email you the moment your gift unlocks; this phone is already remembered."
            : `If that wasn't you, ${first}, ask the organizer: they'll say no and send you a new link.`}
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 border border-line bg-white p-6 md:p-9">
      <div className="flex flex-col gap-3">
        <div className="label-caps flex items-center gap-2 text-gold">
          <LockIcon className="text-gold" />
          {claimedElsewhere ? "Claimed on another phone" : "Claim your gift"}
        </div>
        <p className="m-0 font-serif text-[32px] leading-[1.1] md:text-[40px]">{claimedElsewhere ? "Is this still you?" : `Is this you, ${first}?`}</p>
        <p className="m-0 text-[15px] leading-relaxed text-muted">
          {claimedElsewhere
            ? "This gift was claimed on another phone. If that was you, confirm with a code to use it on this phone."
            : askEmail
              ? "Add your email to open it. It keeps the gift safe, so only you can book it and get the ticket."
              : "Confirm it's you to see your gift code, book your date and download your ticket."}
        </p>
      </div>

      {!sent && askEmail ? (
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <label htmlFor="claim-email" className="flex flex-col gap-1 text-[15px]">
            <span className="font-medium">Your email</span>
            <span className="text-muted">We&apos;ll send you a 6-digit code. The organizer confirms it&apos;s you, and the gift is yours.</span>
          </label>
          <input
            id="claim-email"
            type="email"
            required
            maxLength={120}
            autoComplete="email"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            placeholder="you@email.com"
            className="h-14 w-full max-w-[420px] rounded-[4px] border border-line bg-ivory px-4 text-[16px] focus:border-forest focus:outline-2 focus:outline-offset-2 focus:outline-forest"
          />
          <button type="submit" disabled={sending} className="btn-primary w-full cursor-pointer border-0 disabled:cursor-default disabled:opacity-60 sm:w-fit">
            {sending ? "Sending…" : "Send my code"}
          </button>
        </form>
      ) : !sent ? (
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3 border border-line bg-ivory px-4 py-3.5 text-[15px]">
            <MailIcon className="text-muted" />
            <span className="min-w-0">
              <span className="text-muted">We&apos;ll send a 6-digit code to </span>
              <span className="font-medium break-all">{masked}</span>
            </span>
          </div>
          <button type="button" onClick={send} disabled={sending} className="btn-primary w-full cursor-pointer border-0 disabled:cursor-default disabled:opacity-60 sm:w-fit">
            {sending ? "Sending…" : "Send my code"}
          </button>
        </div>
      ) : (
        <form action={verify} className="flex flex-col gap-4">
          <input type="hidden" name="token" value={token} />
          <label htmlFor="claim-code" className="flex flex-col gap-1 text-[15px]">
            <span className="font-medium">Enter your 6-digit code</span>
            <span className="text-muted">
              Sent to <span className="break-all text-ink">{masked}</span>. It expires in 10 minutes.
            </span>
          </label>
          <input
            id="claim-code"
            name="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            required
            autoFocus
            placeholder="••••••"
            aria-invalid={state.error ? true : undefined}
            aria-describedby={error ? "claim-error" : undefined}
            className="h-16 w-full max-w-[340px] rounded-[4px] border border-line bg-ivory px-4 text-center font-mono text-[30px] tracking-[0.5em] placeholder:text-[color-mix(in_srgb,var(--color-muted)_45%,transparent)] focus:border-forest focus:outline-2 focus:outline-offset-2 focus:outline-forest aria-invalid:border-red-800 md:h-[72px] md:text-[34px]"
          />
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-5">
            <button type="submit" disabled={verifying} className="btn-primary w-full cursor-pointer border-0 disabled:cursor-default disabled:opacity-60 sm:w-fit">
              {verifying ? "Checking…" : "Claim my gift"}
            </button>
            <button
              type="button"
              onClick={send}
              disabled={sending}
              className="inline-flex min-h-[44px] cursor-pointer items-center justify-center border-0 bg-transparent px-2 text-[14px] text-muted underline decoration-line underline-offset-[6px] hover:text-ink disabled:cursor-default disabled:opacity-60"
            >
              {sending ? "Sending…" : "Send a new code"}
            </button>
          </div>
          {resent && !sendError && (
            <p className="m-0 text-[14px] text-forest" role="status">
              A new code is on its way. Check your inbox.
            </p>
          )}
        </form>
      )}

      {error && (
        <p id="claim-error" className="m-0 border-l-2 border-red-800 bg-red-50 px-4 py-3 text-[14px] text-red-800" role="alert">
          {error}
        </p>
      )}

      <p className="m-0 flex items-start gap-2 border-t border-line pt-5 text-[13px] leading-relaxed text-muted">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" className="mt-0.5 shrink-0 text-forest">
          <path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z" />
          <path d="M8.5 12l2.5 2.5 4.5-5" />
        </svg>
        {askEmail
          ? <>Only {first} can claim this gift: the code proves the email is yours, and the organizer confirms it&apos;s you.</>
          : <>Only {first} can claim this gift: the code goes to their own email, and this phone is remembered once it&apos;s confirmed.</>}
      </p>
    </div>
  );
}
