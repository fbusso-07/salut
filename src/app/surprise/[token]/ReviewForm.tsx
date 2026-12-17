"use client";

import { useActionState, useState } from "react";
import { leaveReview, type ActionState } from "./actions";

// 1-5 stars + an optional line. Radio buttons underneath, so it works with keyboard and screen readers.
export default function ReviewForm({ token, existing }: { token: string; existing: { rating: number; body: string | null } | null }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(leaveReview, {});
  const [stars, setStars] = useState(existing?.rating ?? 0);
  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="token" value={token} />
      <div className="flex flex-col gap-1">
        <div className="label-caps text-gold">Verified review</div>
        <p className="m-0 font-serif text-[26px] leading-tight">How was it?</p>
        <p className="m-0 text-[14px] text-muted">Only people who lived the gift can review it. Shown with your first name.</p>
      </div>
      <fieldset className="m-0 flex gap-1 border-0 p-0">
        <legend className="sr-only">Your rating</legend>
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} className="cursor-pointer text-[32px] leading-none text-gold has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-forest">
            <input type="radio" name="rating" value={n} checked={stars === n} onChange={() => setStars(n)} className="sr-only" aria-label={`${n} star${n > 1 ? "s" : ""}`} />
            <span aria-hidden="true">{n <= stars ? "★" : "☆"}</span>
          </label>
        ))}
      </fieldset>
      <label className="flex flex-col gap-2 text-[14px]">
        <span>A line for the next group (optional)</span>
        <textarea name="body" maxLength={400} rows={3} defaultValue={existing?.body ?? ""} className="rounded-2xl border border-line bg-ivory p-4 text-[15px] outline-none focus:border-forest" />
      </label>
      <button type="submit" disabled={pending || stars === 0} className="btn-primary self-start disabled:opacity-60">
        {pending ? "Saving…" : existing ? "Update my review" : "Post my review"}
      </button>
      {state.error && <p role="alert" className="m-0 text-[14px] text-red-800">{state.error}</p>}
      {state.ok && <p role="status" className="m-0 text-[14px] text-forest">{state.ok}</p>}
    </form>
  );
}
