import { Suspense } from "react";
import Loading from "@/components/Loading";
import { VenueContactForm } from "../VenueForms";
import { getMyVenues } from "../data";
import { createClient } from "@/lib/supabase/server";
import { addPerk, removePerk } from "../actions";

export const metadata = { title: "Venue settings — Venue panel — Salut" };

export default function VenueSettingsPage() {
  return (
    <section className="flex flex-col gap-6">
      <div>
        <h2 className="m-0 font-serif text-[28px] font-medium md:text-[32px]">Venue details</h2>
        <p className="mt-1 mb-0 max-w-[620px] text-sm text-muted">The address and phone go on the ticket guests show on the day.</p>
      </div>
      <Suspense fallback={<Loading label="Loading your venues…" />}>
        <Contacts />
      </Suspense>
    </section>
  );
}

async function Contacts() {
  const { user, venues } = await getMyVenues();
  if (!user || !venues.length) return null; // the layout shows the sign-in / no-venue message
  return (
    <div className="flex flex-col gap-5">
      {venues.map((v) => (
        <div key={v.id} className="border border-line bg-white p-5 md:p-6">
          <div className="font-serif text-[24px] leading-tight">{v.name}</div>
          <div className="mb-4 text-sm text-muted">{v.city}</div>
          <VenueContactForm id={v.id} address={v.address} phone={v.phone} />
          <Perks venueId={v.id} />
        </div>
      ))}
    </div>
  );
}

const LEVEL_NAME: Record<string, string> = { habitue: "Habitué", maison: "Maison" };

// Perks for Salut members (Habitué: 2+ gifts organized, Maison: 5+). The venue offers and pays for them.
async function Perks({ venueId }: { venueId: string }) {
  const supabase = await createClient();
  const { data: perks } = await supabase.from("venue_perks").select("id, title, min_level").eq("venue_id", venueId).order("created_at");
  const input = "rounded-none border border-line bg-ivory px-3 py-2.5 text-sm text-ink";
  return (
    <div className="mt-6 border-t border-line pt-5">
      <div className="font-serif text-[20px]">Member perks</div>
      <p className="mt-1 mb-3 text-sm text-muted">Say thank you to the people who bring you groups. Habitué = 2+ gifts organized, Maison = 5+.</p>
      <ul className="m-0 mb-4 flex list-none flex-col gap-2 p-0">
        {(perks ?? []).map((p) => (
          <li key={p.id} className="flex items-center justify-between gap-3 bg-sand px-3 py-2 text-sm">
            <span><b className="font-medium">{LEVEL_NAME[p.min_level] ?? p.min_level}</b> · {p.title}</span>
            <form action={removePerk}>
              <input type="hidden" name="id" value={p.id} />
              <button type="submit" className="cursor-pointer border-0 bg-transparent p-0 text-sm text-muted underline hover:text-ink">Remove</button>
            </form>
          </li>
        ))}
        {!perks?.length && <li className="text-sm text-muted">No perks yet.</li>}
      </ul>
      <form action={addPerk} className="flex flex-wrap gap-2">
        <input type="hidden" name="venue_id" value={venueId} />
        <label className="sr-only" htmlFor={`perk-${venueId}`}>Perk</label>
        <input id={`perk-${venueId}`} name="title" required minLength={3} maxLength={120} placeholder="e.g. Welcome glass of champagne" className={`${input} min-w-0 flex-[1_1_240px]`} />
        <label className="sr-only" htmlFor={`lvl-${venueId}`}>Level</label>
        <select id={`lvl-${venueId}`} name="min_level" className={input} defaultValue="habitue">
          <option value="habitue">Habitué</option>
          <option value="maison">Maison</option>
        </select>
        <button type="submit" className="cursor-pointer rounded-full border-0 bg-forest px-5 py-2.5 text-sm text-ivory hover:bg-ink">Add perk</button>
      </form>
    </div>
  );
}
