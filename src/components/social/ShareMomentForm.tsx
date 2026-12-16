"use client";

/* eslint-disable @next/next/no-img-element */
import { useActionState, useState } from "react";
import { shareMoment, type FormState } from "./actions";

type Existing = { photoUrl: string; caption: string | null; visibility: "public" | "givers" | "private" } | null;

// After the experience, the recipient can share a photo of the day and choose who sees it.
export default function ShareMomentForm({ token, existing }: { token: string; existing: Existing }) {
  const [state, action, pending] = useActionState<FormState, FormData>(shareMoment, {});
  const [preview, setPreview] = useState<string | null>(existing?.photoUrl ?? null);
  const [fileError, setFileError] = useState("");

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    setFileError("");
    if (!f) return;
    if (f.size > 5 * 1024 * 1024) {
      setFileError("The photo is larger than 5 MB.");
      e.target.value = "";
      return;
    }
    setPreview(URL.createObjectURL(f));
  }

  return (
    <form action={action} className="flex flex-col gap-4 border-t border-line pt-4">
      <input type="hidden" name="token" value={token} />
      <div>
        <div className="text-xs font-semibold tracking-[0.2em] text-gold">SHARE YOUR MOMENT</div>
        <p className="m-0 mt-1 text-sm text-muted">A photo of the day for the friends who made it happen. You choose who sees it.</p>
      </div>

      <label className="flex cursor-pointer flex-col gap-2">
        {preview ? (
          <img src={preview} alt="Your Moment" className="aspect-[4/5] w-full max-w-[280px] object-cover" />
        ) : (
          <span className="flex aspect-[4/5] w-full max-w-[280px] items-center justify-center border border-dashed border-line bg-sand text-sm text-muted">Add a photo</span>
        )}
        <span className="w-fit rounded-full border border-ink px-5 py-2.5 text-sm hover:bg-ink hover:text-ivory">{preview ? "Change photo" : "Choose a photo"}</span>
        <input type="file" name="photo" accept="image/jpeg,image/png,image/webp" required={!existing} onChange={onFile} className="sr-only" />
        <span className="text-xs text-muted">JPG, PNG or WebP, up to 5 MB.</span>
        {fileError && <span className="text-xs text-red-800" role="alert">{fileError}</span>}
      </label>

      <label className="flex flex-col gap-2">
        <span className="text-xs font-semibold tracking-[0.2em] text-gold">A FEW WORDS</span>
        <textarea name="caption" maxLength={280} rows={2} defaultValue={existing?.caption ?? ""} placeholder="Best birthday ever. Thank you, all of you." className="w-full rounded border border-line bg-white px-4 py-3 text-base text-ink focus:border-forest focus:outline-none" />
      </label>

      <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
        <legend className="mb-2 text-xs font-semibold tracking-[0.2em] text-gold">WHO CAN SEE IT</legend>
        {[
          ["public", "Public", "On Salut's Moments page and the organizer's profile."],
          ["givers", "Only the friends who gifted it", "Not public: the gift's organizer sees it in their Salut account."],
          ["private", "Just me", "Saved here, seen by nobody else."],
        ].map(([value, label, hint]) => (
          <label key={value} className="flex cursor-pointer items-start gap-3 text-sm">
            <input type="radio" name="visibility" value={value} defaultChecked={(existing?.visibility ?? "public") === value} className="mt-1 accent-[#1F3D2F]" />
            <span>
              {label}
              <span className="block text-xs text-muted">{hint}</span>
            </span>
          </label>
        ))}
      </fieldset>

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={pending || !!fileError} className="cursor-pointer rounded-full border-0 bg-forest px-6 py-3 text-sm text-ivory hover:bg-ink disabled:opacity-60">
          {pending ? "Saving…" : existing ? "Update my Moment" : "Share my Moment"}
        </button>
        {state.error && <p className="m-0 text-sm text-red-800" role="alert">{state.error}</p>}
        {state.ok && <p className="m-0 text-sm text-forest" role="status">{state.ok}</p>}
      </div>
    </form>
  );
}
