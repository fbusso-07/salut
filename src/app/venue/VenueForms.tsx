"use client";

import { useActionState, useState } from "react";
import { addItem, updateItem, updateVenueContact, type VenueState } from "./actions";
import { TIERS, TIER_LABEL } from "@/lib/catalog";

const inputCls = "w-full rounded border border-line bg-white px-3 py-2 text-sm text-ink focus:border-forest focus:outline-none";

export function EditItemForm({ id, price, description, active, perPerson, maxGuests }: { id: string; price: number; description: string; active: boolean; perPerson: number | null; maxGuests: number | null }) {
  const [state, action, pending] = useActionState<VenueState, FormData>(updateItem, {});
  const [open, setOpen] = useState(false);
  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="w-fit cursor-pointer border-0 bg-transparent p-0 text-sm text-forest underline">
        Edit price, text or availability
      </button>
    );
  }
  return (
    <form action={action} className="flex flex-col gap-2">
      <input type="hidden" name="id" value={id} />
      <label className="text-xs text-muted">Price (US$)<input name="price" type="number" min={10} step="1" defaultValue={price / 100} className={inputCls} /></label>
      <div className="grid grid-cols-2 gap-2">
        <label className="text-xs text-muted">Each extra person (US$)<input name="per_person" type="number" min={1} defaultValue={perPerson ? perPerson / 100 : ""} placeholder="Fixed" className={inputCls} /></label>
        <label className="text-xs text-muted">Maximum people<input name="max_guests" type="number" min={1} max={30} defaultValue={maxGuests ?? ""} className={inputCls} /></label>
      </div>
      <label className="text-xs text-muted">Description<textarea name="description" rows={3} defaultValue={description} className={inputCls} /></label>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={active} /> Available on Salut</label>
      <div className="flex items-center gap-3">
        <button type="submit" disabled={pending} className="cursor-pointer rounded-full border-0 bg-forest px-4 py-2 text-sm text-ivory disabled:opacity-60">{pending ? "Saving…" : "Save"}</button>
        <button type="button" onClick={() => setOpen(false)} className="cursor-pointer border-0 bg-transparent text-sm text-muted">Close</button>
      </div>
      {state.error && <span className="text-xs text-red-800">{state.error}</span>}
      {state.ok && <span className="text-xs text-forest">{state.ok}</span>}
    </form>
  );
}

export function AddItemForm({ venueId }: { venueId: string }) {
  const [state, action, pending] = useActionState<VenueState, FormData>(addItem, {});
  const [open, setOpen] = useState(false);
  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="flex min-h-[200px] cursor-pointer items-center justify-center border border-dashed border-line bg-transparent text-forest hover:border-forest">
        + Publish a new gift
      </button>
    );
  }
  return (
    <form action={action} className="flex flex-col gap-2 border border-line bg-white p-4">
      <input type="hidden" name="venue_id" value={venueId} />
      <div className="font-serif text-[22px]">New gift</div>
      <input name="title" required maxLength={80} placeholder="Title, e.g. Sunset dinner for two" className={inputCls} />
      <textarea name="description" required rows={3} maxLength={400} placeholder="What makes it special" className={inputCls} />
      <input name="includes" placeholder="What's included, separated by commas" className={inputCls} />
      <div className="grid grid-cols-2 gap-2">
        <select name="kind" className={inputCls} defaultValue="experience"><option value="experience">Experience</option><option value="product">Gift to keep</option></select>
        <select name="tier" className={inputCls} defaultValue="reserve">{TIERS.map((t) => <option key={t} value={t}>{TIER_LABEL[t]}</option>)}</select>
        <label className="text-xs text-muted">Price (US$)<input name="price" type="number" min={10} required className={inputCls} /></label>
        <label className="text-xs text-muted">That price is for how many people<input name="guests" type="number" min={1} max={20} defaultValue={2} className={inputCls} /></label>
        <label className="text-xs text-muted">Each extra person (US$)<input name="per_person" type="number" min={1} placeholder="Leave empty if fixed" className={inputCls} /></label>
        <label className="text-xs text-muted">Maximum people<input name="max_guests" type="number" min={1} max={30} defaultValue={8} className={inputCls} /></label>
      </div>
      <div className="flex items-center gap-3">
        <button type="submit" disabled={pending} className="cursor-pointer rounded-full border-0 bg-forest px-4 py-2 text-sm text-ivory disabled:opacity-60">{pending ? "Publishing…" : "Publish"}</button>
        <button type="button" onClick={() => setOpen(false)} className="cursor-pointer border-0 bg-transparent text-sm text-muted">Cancel</button>
      </div>
      {state.error && <span className="text-xs text-red-800">{state.error}</span>}
      {state.ok && <span className="text-xs text-forest">{state.ok}</span>}
    </form>
  );
}

export function VenueContactForm({ id, address, phone }: { id: string; address: string | null; phone: string | null }) {
  const [state, action, pending] = useActionState<VenueState, FormData>(updateVenueContact, {});
  return (
    <form action={action} className="mb-5 flex flex-wrap items-end gap-2">
      <input type="hidden" name="id" value={id} />
      <label className="min-w-[260px] grow text-xs text-muted">Address (shown on tickets)<input name="address" defaultValue={address ?? ""} className={inputCls} /></label>
      <label className="w-[200px] text-xs text-muted">Phone<input name="phone" defaultValue={phone ?? ""} className={inputCls} /></label>
      <button type="submit" disabled={pending} className="cursor-pointer rounded-full border border-forest bg-transparent px-4 py-2 text-sm text-forest disabled:opacity-60">{pending ? "Saving…" : "Save"}</button>
      {state.error && <span className="w-full text-xs text-red-800">{state.error}</span>}
      {state.ok && <span className="w-full text-xs text-forest">{state.ok}</span>}
    </form>
  );
}
