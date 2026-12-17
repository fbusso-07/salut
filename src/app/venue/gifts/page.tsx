import { Suspense } from "react";
import PhotoBox from "@/components/PhotoBox";
import PhotoUploader from "@/components/PhotoUploader";
import GalleryThumbs from "./GalleryThumbs";
import TierBadge from "@/components/TierBadge";
import { formatUSD } from "@/lib/catalog";
import { AddItemForm, EditItemForm, StatusToggle } from "../VenueForms";
import { getMyVenues } from "../data";
import { PanelHeading, PanelSkeleton } from "../ui";

export const metadata = { title: "Gifts — Venue panel — Salut" };

export default function VenueGiftsPage() {
  return (
    <div className="flex flex-col gap-8">
      <PanelHeading
        eyebrow="Gifts"
        title="Your gifts on Salut"
        text="Listing on Salut is free. Add great photos: they are the first thing a group looks at."
      />
      <Suspense fallback={<PanelSkeleton label="Loading your gifts…" rows={3} />}>
        <Gifts />
      </Suspense>
    </div>
  );
}

async function Gifts() {
  const { user, venues } = await getMyVenues();
  if (!user || !venues.length) return null; // the layout shows the sign-in / no-venue message
  return (
    <div className="flex flex-col gap-14">
      {venues.map((v) => {
        const live = v.catalog_items.filter((i) => i.active).length;
        return (
          <section key={v.id} aria-label={v.name} className="flex flex-col gap-4">
            {venues.length > 1 && (
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-3">
                <h3 className="m-0 font-serif text-[26px] leading-tight font-medium">{v.name}</h3>
                <span className="text-[13px] text-muted">{v.city} · {live} of {v.catalog_items.length} live</span>
              </div>
            )}
            {venues.length === 1 && v.catalog_items.length > 0 && (
              <p className="m-0 text-[14px] text-muted">
                <b className="font-medium text-ink tabular-nums">{live}</b> of {v.catalog_items.length} live on Salut
              </p>
            )}
            <ul className="m-0 flex list-none flex-col gap-3 p-0">
              {v.catalog_items.map((item) => (
                <li key={item.id} className="border border-line bg-white p-4 md:p-5">
                  <div className="grid grid-cols-[88px_1fr] gap-4 md:grid-cols-[128px_1fr_auto] md:gap-6">
                    <div className={`relative aspect-square overflow-hidden bg-sand md:aspect-[4/3] ${item.active ? "" : "opacity-60"}`}>
                      <PhotoBox src={item.photo_url} label={item.title} className="absolute inset-0 h-full" loading="lazy" sizes="(min-width: 1024px) 33vw, 100vw" />
                    </div>
                    <div className="flex min-w-0 flex-col gap-1.5">
                      <div className="text-[10px] font-semibold text-gold md:text-[11px]"><TierBadge tier={item.tier} withTagline={false} /></div>
                      <div className="font-serif text-[21px] leading-[1.1] break-words md:text-[24px]">{item.title}</div>
                      <div className="text-[14px] text-muted">
                        {formatUSD(item.price_cents)}
                        {item.price_per_person_cents ? ` · ${formatUSD(item.price_per_person_cents)} each extra person` : ""}
                      </div>
                    </div>
                    <div className="col-span-2 flex items-center justify-between gap-3 border-t border-line pt-3 md:col-span-1 md:items-start md:border-0 md:pt-0">
                      <StatusToggle
                        id={item.id}
                        title={item.title}
                        price={item.price_cents}
                        description={item.description}
                        active={item.active}
                        perPerson={item.price_per_person_cents}
                        maxGuests={item.max_guests}
                      />
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap items-start gap-3 border-t border-line pt-4">
                    <PhotoUploader itemId={item.id} />
                    {(item.gallery ?? []).length < 4 && <PhotoUploader itemId={item.id} mode="gallery" />}
                    <GalleryThumbs itemId={item.id} title={item.title} urls={item.gallery ?? []} />
                    <EditItemForm id={item.id} price={item.price_cents} description={item.description} active={item.active} perPerson={item.price_per_person_cents} maxGuests={item.max_guests} />
                  </div>
                </li>
              ))}
            </ul>
            <AddItemForm venueId={v.id} />
          </section>
        );
      })}
    </div>
  );
}
