import { Suspense } from "react";
import Loading from "@/components/Loading";
import { getMyVenues } from "../data";

export const metadata = { title: "Insights — Venue panel — Salut" };

export default function VenueInsightsPage() {
  return (
    <section className="flex flex-col gap-4">
      <div>
        <h2 className="m-0 font-serif text-[28px] font-medium md:text-[32px]">What people are asking for</h2>
        <p className="mt-1 mb-0 max-w-[620px] text-sm text-muted">Gifts the AI concierge was asked for that Salut doesn&apos;t offer yet. A good list of ideas to add next.</p>
      </div>
      <Suspense fallback={<Loading label="Loading insights…" />}>
        <Wishes />
      </Suspense>
    </section>
  );
}

// Demand data from the AI concierge: what people asked for that Salut doesn't offer yet
async function Wishes() {
  const { supabase, user, venues } = await getMyVenues();
  if (!user || !venues.length) return null; // the layout shows the sign-in / no-venue message
  const { data: wishes } = await supabase.from("unmet_wishes").select("wish, country, created_at").order("created_at", { ascending: false }).limit(20);

  if (!wishes?.length) {
    return <p className="m-0 text-muted">Nothing yet. As people use the concierge, their unmet wishes show up here.</p>;
  }
  return (
    <div className="border border-line bg-sand p-6">
      <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
        {wishes.map((w, i) => (
          <li key={i} className="max-w-full rounded-full border border-line bg-white px-4 py-2 text-sm break-words">{w.wish} <span className="text-muted">· {w.country}</span></li>
        ))}
      </ul>
    </div>
  );
}
