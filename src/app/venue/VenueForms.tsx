"use client";

import { useActionState, useState } from "react";
import { addItem, updateItem, updateVenueContact, type VenueState } from "./actions";
import { TIERS, TIER_LABEL } from "@/lib/catalog";
import { btnSmall, btnSmallOutline, fieldLabel, focusRing, inputCls } from "./ui";

function Feedback({ state }: { state: VenueState }) {
  if (state.error) return <p className="m-0 text-[13px] text-red-800" role="alert">{state.error}</p>;
  if (state.ok) return <p className="m-0 text-[13px] text-forest" role="status">{state.ok}</p>;
  return null;
}

type ItemProps = { id: string; price: number; description: string; active: boolean; perPerson: number | null; maxGuests: number | null };

// Live / Paused switch. Sends the item's current values through the same updateItem action
// (same validation), only flipping "Available on Salut".
export function StatusToggle({ id, price, description, active, perPerson, maxGuests, title }: ItemProps & { title: string }) {
  const [state, action, pending] = useActionState<VenueState, FormData>(updateItem, {});
  const next = !active;
  return (
    <form action={action} className="flex flex-col items-start gap-1">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="price" value={price / 100} />
      <input type="hidden" name="per_person" value={perPerson ? perPerson / 100 : ""} />
      <input type="hidden" name="max_guests" value={maxGuests ?? ""} />
      <input type="hidden" name="description" value={description} />
      {next && <input type="hidden" name="active" value="on" />}
      <button
        type="submit"
        role="switch"
        aria-checked={active}
        aria-label={`${title}: available on Salut`}
        disabled={pending}
        className={`inline-flex min-h-[44px] cursor-pointer items-center gap-3 rounded-full border-0 bg-transparent p-0 text-[14px] text-ink disabled:cursor-wait disabled:opacity-60 ${focusRing}`}
      >
        <span className={`relative inline-flex h-7 w-12 shrink-0 rounded-full border transition-colors ${active ? "border-forest bg-forest" : "border-line bg-sand"}`}>
          <span className={`absolute top-[3px] left-[3px] h-5 w-5 rounded-full bg-white shadow-[0_1px_3px_rgba(20,20,20,0.25)] transition-transform ${active ? "translate-x-5" : ""}`} />
        </span>
        <span className="font-medium">{pending ? "Saving…" : active ? "Live" : "Paused"}</span>
      </button>
      {state.error && <Feedback state={state} />}
    </form>
  );
}

export function EditItemForm({ id, price, description, active, perPerson, maxGuests }: ItemProps) {
  const [state, action, pending] = useActionState<VenueState, FormData>(updateItem, {});
  const [open, setOpen] = useState(false);
  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className={btnSmallOutline}>
        Edit details
      </button>
    );
  }
  return (
    <form action={action} className="flex w-full flex-col gap-4 border-t border-line pt-5">
      <input type="hidden" name="id" value={id} />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <label className={fieldLabel}>
          Price (US$)
          <input name="price" type="number" min={10} step="1" defaultValue={price / 100} className={inputCls} />
        </label>
        <label className={fieldLabel}>
          Each extra person (US$)
          <input name="per_person" type="number" min={1} defaultValue={perPerson ? perPerson / 100 : ""} placeholder="Fixed" className={inputCls} />
        </label>
        <label className={fieldLabel}>
          Maximum people
          <input name="max_guests" type="number" min={1} max={30} defaultValue={maxGuests ?? ""} className={inputCls} />
        </label>
      </div>
      <label className={fieldLabel}>
        Description
        <textarea name="description" rows={3} defaultValue={description} className={inputCls} />
      </label>
      <label className="flex min-h-[44px] cursor-pointer items-center gap-3 text-[14px]">
        <input type="checkbox" name="active" defaultChecked={active} className="h-5 w-5 accent-[#1F3D2F]" />
        Available on Salut
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className={btnSmall}>{pending ? "Saving…" : "Save changes"}</button>
        <button type="button" onClick={() => setOpen(false)} className={`min-h-[44px] cursor-pointer border-0 bg-transparent px-2 text-[14px] text-muted hover:text-ink ${focusRing}`}>
          Close
        </button>
        <Feedback state={state} />
      </div>
    </form>
  );
}

export function AddItemForm({ venueId }: { venueId: string }) {
  const [state, action, pending] = useActionState<VenueState, FormData>(addItem, {});
  const [open, setOpen] = useState(false);
  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`flex min-h-[72px] w-full cursor-pointer items-center justify-center gap-3 border border-dashed border-line bg-transparent text-[15px] font-medium text-forest transition-colors hover:border-forest hover:bg-white ${focusRing}`}
      >
        <span aria-hidden="true" className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-forest text-[18px] leading-none text-ivory">+</span>
        Publish a new gift
      </button>
    );
  }
  return (
    <form action={action} className="flex flex-col gap-6 border border-line bg-white p-5 md:p-8">
      <input type="hidden" name="venue_id" value={venueId} />
      <div className="flex flex-col gap-1">
        <div className="label-caps text-gold">New gift</div>
        <p className="m-0 font-serif text-[26px] leading-tight">What would you like to offer?</p>
      </div>

      <fieldset className="m-0 flex min-w-0 flex-col gap-4 border-0 p-0">
        <legend className="mb-3 p-0 text-[12px] font-semibold tracking-[0.14em] text-muted uppercase">The gift</legend>
        <label className={fieldLabel}>
          Title
          <input name="title" required maxLength={80} placeholder="e.g. Sunset dinner for two" className={inputCls} />
        </label>
        <label className={fieldLabel}>
          Description
          <textarea name="description" required rows={3} maxLength={400} placeholder="What makes it special" className={inputCls} />
        </label>
        <label className={fieldLabel}>
          What&apos;s included
          <input name="includes" placeholder="Separated by commas" className={inputCls} />
        </label>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className={fieldLabel}>
            Type
            <select name="kind" className={inputCls} defaultValue="experience">
              <option value="experience">Experience</option>
              <option value="product">Gift to keep</option>
            </select>
          </label>
          <label className={fieldLabel}>
            Level
            <select name="tier" className={inputCls} defaultValue="reserve">
              {TIERS.map((t) => <option key={t} value={t}>{TIER_LABEL[t]}</option>)}
            </select>
          </label>
        </div>
      </fieldset>

      <fieldset className="m-0 flex min-w-0 flex-col gap-4 border-0 border-t border-line p-0 pt-6">
        <legend className="sr-only">Price and people</legend>
        <span aria-hidden="true" className="text-[12px] font-semibold tracking-[0.14em] text-muted uppercase">Price and people</span>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className={fieldLabel}>
            Price (US$)
            <input name="price" type="number" min={10} required className={inputCls} />
          </label>
          <label className={fieldLabel}>
            That price is for how many people
            <input name="guests" type="number" min={1} max={20} defaultValue={2} className={inputCls} />
          </label>
          <label className={fieldLabel}>
            Each extra person (US$)
            <input name="per_person" type="number" min={1} placeholder="Leave empty if fixed" className={inputCls} />
          </label>
          <label className={fieldLabel}>
            Maximum people
            <input name="max_guests" type="number" min={1} max={30} defaultValue={8} className={inputCls} />
          </label>
        </div>
      </fieldset>

      <div className="flex flex-wrap items-center gap-3 border-t border-line pt-6">
        <button type="submit" disabled={pending} className={btnSmall}>{pending ? "Publishing…" : "Publish"}</button>
        <button type="button" onClick={() => setOpen(false)} className={`min-h-[44px] cursor-pointer border-0 bg-transparent px-2 text-[14px] text-muted hover:text-ink ${focusRing}`}>
          Cancel
        </button>
        <Feedback state={state} />
      </div>
    </form>
  );
}

export function VenueContactForm({ id, address, phone }: { id: string; address: string | null; phone: string | null }) {
  const [state, action, pending] = useActionState<VenueState, FormData>(updateVenueContact, {});
  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="id" value={id} />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-[2fr_1fr]">
        <label className={fieldLabel}>
          Address
          <input name="address" defaultValue={address ?? ""} autoComplete="street-address" className={inputCls} />
          <span className="text-[12px] font-normal text-muted">Printed on the guest&apos;s ticket.</span>
        </label>
        <label className={fieldLabel}>
          Phone
          <input name="phone" type="tel" defaultValue={phone ?? ""} autoComplete="tel" className={inputCls} />
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className={btnSmall}>{pending ? "Saving…" : "Save details"}</button>
        <Feedback state={state} />
      </div>
    </form>
  );
}
