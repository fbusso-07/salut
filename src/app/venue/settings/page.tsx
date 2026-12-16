import { Suspense } from "react";
import { VenueContactForm } from "../VenueForms";
import { getMyVenues } from "../data";
import { createClient } from "@/lib/supabase/server";
import { addPerk, removePerk } from "../actions";
import { PanelHeading, PanelSkeleton, btnSmall, focusRing, inputCls } from "../ui";

export const metadata = { title: "Venue settings — Venue panel — Salut" };

export default function VenueSettingsPage() {
  return (
    <div className="flex max-w-[860px] flex-col gap-8">
      <PanelHeading eyebrow="Settings" title="Venue details" text="The address and phone go on the ticket guests show on the day." />
      <Suspense fallback={<PanelSkeleton label="Loading your venues…" rows={2} />}>
        <Contacts />
      </Suspense>
    </div>
  );
}

function Group({ title, text, children }: { title: string; text?: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-5 p-5 md:p-7">
      <div className="flex flex-col gap-1">
        <h4 className="m-0 text-[12px] font-semibold tracking-[0.14em] text-muted uppercase">{title}</h4>
        {text && <p className="m-0 text-[14px] leading-relaxed text-muted">{text}</p>}
      </div>
      {children}
    </section>
  );
}

async function Contacts() {
  const { user, venues } = await getMyVenues();
  if (!user || !venues.length) return null; // the layout shows the sign-in / no-venue message
  return (
    <div className="flex flex-col gap-8">
      {venues.map((v) => (
        <article key={v.id} className="border border-line bg-white">
          <header className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line px-5 py-4 md:px-7">
            <h3 className="m-0 font-serif text-[24px] leading-tight font-medium">{v.name}</h3>
            <span className="text-[13px] text-muted">{v.city}</span>
          </header>
          <div className="flex flex-col divide-y divide-line">
            <Group title="On the ticket">
              <VenueContactForm id={v.id} address={v.address} phone={v.phone} />
            </Group>
            <Perks venueId={v.id} />
          </div>
        </article>
      ))}
    </div>
  );
}

const LEVEL_NAME: Record<string, string> = { habitue: "Habitué", maison: "Maison" };

// Perks for Salut members (Habitué: 2+ gifts organized, Maison: 5+). The venue offers and pays for them.
async function Perks({ venueId }: { venueId: string }) {
  const supabase = await createClient();
  const { data: perks } = await supabase.from("venue_perks").select("id, title, min_level").eq("venue_id", venueId).order("created_at");
  return (
    <Group title="Member perks" text="Say thank you to the people who bring you groups. Habitué = 2+ gifts organized, Maison = 5+.">
      {perks?.length ? (
        <ul className="m-0 flex list-none flex-col divide-y divide-line border border-line p-0">
          {perks.map((p) => (
            <li key={p.id} className="flex items-center justify-between gap-3 px-4 py-2 text-[14px]">
              <span className="flex min-w-0 flex-wrap items-center gap-2">
                <span className="rounded-full border border-gold-light px-2.5 py-0.5 text-[11px] font-semibold tracking-[0.12em] text-gold uppercase">{LEVEL_NAME[p.min_level] ?? p.min_level}</span>
                <span className="break-words">{p.title}</span>
              </span>
              <form action={removePerk}>
                <input type="hidden" name="id" value={p.id} />
                <button
                  type="submit"
                  aria-label={`Remove perk: ${p.title}`}
                  className={`min-h-[44px] cursor-pointer border-0 bg-transparent px-2 text-[14px] text-muted underline decoration-line underline-offset-4 hover:text-ink hover:decoration-ink ${focusRing}`}
                >
                  Remove
                </button>
              </form>
            </li>
          ))}
        </ul>
      ) : (
        <p className="m-0 border border-dashed border-line px-4 py-4 text-[14px] text-muted">No perks yet. Add your first one below.</p>
      )}
      <form action={addPerk} className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_160px_auto] sm:items-end">
        <input type="hidden" name="venue_id" value={venueId} />
        <label className="flex flex-col gap-1.5 text-[13px] font-medium" htmlFor={`perk-${venueId}`}>
          New perk
          <input id={`perk-${venueId}`} name="title" required minLength={3} maxLength={120} placeholder="e.g. Welcome glass of champagne" className={inputCls} />
        </label>
        <label className="flex flex-col gap-1.5 text-[13px] font-medium" htmlFor={`lvl-${venueId}`}>
          From level
          <select id={`lvl-${venueId}`} name="min_level" className={inputCls} defaultValue="habitue">
            <option value="habitue">Habitué</option>
            <option value="maison">Maison</option>
          </select>
        </label>
        <button type="submit" className={btnSmall}>Add perk</button>
      </form>
    </Group>
  );
}
