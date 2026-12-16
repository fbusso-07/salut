import { Suspense } from "react";
import Loading from "@/components/Loading";
import PhotoBox from "@/components/PhotoBox";
import PhotoUploader from "@/components/PhotoUploader";
import TierBadge from "@/components/TierBadge";
import { formatUSD } from "@/lib/catalog";
import { AddItemForm, EditItemForm } from "../VenueForms";
import { getMyVenues } from "../data";

export const metadata = { title: "Gifts — Venue panel — Salut" };

export default function VenueGiftsPage() {
  return (
    <div className="flex flex-col gap-10">
      <p className="m-0 max-w-[560px] leading-normal text-muted">
        Listing on Salut is free. Add great photos: they are the first thing a group looks at.
      </p>
      <Suspense fallback={<Loading label="Loading your gifts…" />}>
        <Gifts />
      </Suspense>
    </div>
  );
}

async function Gifts() {
  const { user, venues } = await getMyVenues();
  if (!user || !venues.length) return null; // the layout shows the sign-in / no-venue message
  return (
    <div className="flex flex-col gap-12">
      {venues.map((v) => (
        <section key={v.id}>
          <h2 className="m-0 font-serif text-[28px] font-medium md:text-[32px]">{v.name}</h2>
          <div className="mb-5 text-sm text-muted">{v.city}</div>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(min(260px,100%),1fr))] gap-5">
            {v.catalog_items.map((item) => (
              <div key={item.id} className="flex flex-col border border-line bg-white">
                <PhotoBox src={item.photo_url} label={item.title} className="h-[170px]" />
                <div className="flex flex-col gap-2 p-4">
                  <div className="text-xs font-semibold text-gold"><TierBadge tier={item.tier} withTagline={false} /></div>
                  <div className="font-serif text-[22px] leading-tight">{item.title}</div>
                  <div className="text-sm text-muted">
                    {formatUSD(item.price_cents)}
                    {!item.active && <span className="ml-2 rounded-full bg-sand px-2 py-0.5 text-xs">Paused</span>}
                  </div>
                  <PhotoUploader itemId={item.id} />
                  <EditItemForm id={item.id} price={item.price_cents} description={item.description} active={item.active} perPerson={item.price_per_person_cents} maxGuests={item.max_guests} />
                </div>
              </div>
            ))}
            <AddItemForm venueId={v.id} />
          </div>
        </section>
      ))}
    </div>
  );
}
