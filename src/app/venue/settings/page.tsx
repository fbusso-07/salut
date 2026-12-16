import { Suspense } from "react";
import Loading from "@/components/Loading";
import { VenueContactForm } from "../VenueForms";
import { getMyVenues } from "../data";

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
        </div>
      ))}
    </div>
  );
}
