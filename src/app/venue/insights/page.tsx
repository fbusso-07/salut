import { Suspense } from "react";
import { getMyVenues, getMyVouchers } from "../data";
import { EmptyState, PanelHeading, PanelSkeleton } from "../ui";

export const metadata = { title: "Insights — Venue panel — Salut" };

export default function VenueInsightsPage() {
  return (
    <div className="flex flex-col gap-8">
      <PanelHeading eyebrow="Insights" title="How your gifts are doing" text="Your vouchers at a glance, and what people ask the concierge for." />
      <Suspense fallback={<PanelSkeleton label="Loading insights…" rows={3} />}>
        <Insights />
      </Suspense>
    </div>
  );
}

type Bar = { label: string; value: number; tone?: "forest" | "gold" | "muted" };

const TONE = { forest: "bg-forest", gold: "bg-gold-light", muted: "bg-line" };

// Simple horizontal bars, scaled to the largest value
function Bars({ title, caption, bars }: { title: string; caption: string; bars: Bar[] }) {
  const max = Math.max(1, ...bars.map((b) => b.value));
  return (
    <section className="flex flex-col gap-5 border border-line bg-white p-5 md:p-7">
      <div className="flex flex-col gap-1">
        <h3 className="m-0 font-serif text-[24px] leading-tight font-medium">{title}</h3>
        <p className="m-0 text-[13px] text-muted">{caption}</p>
      </div>
      <ul className="m-0 flex list-none flex-col gap-4 p-0">
        {bars.map((b) => (
          <li key={b.label} className="flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between gap-3 text-[14px]">
              <span className="min-w-0 break-words">{b.label}</span>
              <span className="font-medium tabular-nums">{b.value}</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-sand" aria-hidden="true">
              <div className={`h-2 rounded-full ${TONE[b.tone ?? "forest"]}`} style={{ width: `${b.value ? Math.max(3, (b.value / max) * 100) : 0}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

async function Insights() {
  const { supabase, user, venues } = await getMyVenues();
  if (!user || !venues.length) return null; // the layout shows the sign-in / no-venue message
  const [vouchers, { data: wishes }] = await Promise.all([
    getMyVouchers(),
    // Demand data from the AI concierge: what people asked for that Salut doesn't offer yet
    supabase.from("unmet_wishes").select("wish, country, created_at").order("created_at", { ascending: false }).limit(20),
  ]);

  const redeemed = vouchers.filter((v) => v.status === "redeemed").length;
  const booked = vouchers.filter((v) => v.status !== "redeemed" && v.booking_at).length;
  const waiting = vouchers.length - redeemed - booked;
  const items = venues.flatMap((v) => v.catalog_items);
  const live = items.filter((i) => i.active).length;

  const byCountry = new Map<string, number>();
  for (const w of wishes ?? []) byCountry.set(w.country || "Other", (byCountry.get(w.country || "Other") ?? 0) + 1);
  const countryBars: Bar[] = [...byCountry.entries()].sort((a, b) => b[1] - a[1]).map(([label, value]) => ({ label, value, tone: "gold" }));

  return (
    <div className="flex flex-col gap-10">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Bars
          title="Vouchers"
          caption={`${vouchers.length} in total, from every group gift completed for you.`}
          bars={[
            { label: "Booked, date set", value: booked, tone: "forest" },
            { label: "Waiting for a date", value: waiting, tone: "gold" },
            { label: "Used", value: redeemed, tone: "muted" },
          ]}
        />
        <Bars
          title="Your gifts"
          caption="What groups can choose from today."
          bars={[
            { label: "Live on Salut", value: live, tone: "forest" },
            { label: "Paused", value: items.length - live, tone: "muted" },
          ]}
        />
      </div>

      <section aria-labelledby="wishes-title" className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <div className="label-caps text-gold">Unmet wishes</div>
          <h3 id="wishes-title" className="m-0 font-serif text-[28px] leading-[1.05] font-medium md:text-[34px]">What people are asking for</h3>
          <p className="m-0 max-w-[620px] text-[15px] leading-relaxed text-muted">Gifts the AI concierge was asked for that Salut doesn&apos;t offer yet. A good list of ideas to add next.</p>
        </div>
        {!wishes?.length ? (
          <EmptyState title="Nothing yet" text="As people use the concierge, their unmet wishes show up here." />
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_1.6fr]">
            <Bars title="By country" caption={`The latest ${wishes.length} wishes.`} bars={countryBars} />
            <ul className="m-0 flex list-none flex-col divide-y divide-line border border-line bg-white p-0">
              {wishes.map((w, i) => (
                <li key={i} className="flex items-start justify-between gap-4 px-5 py-4 text-[15px]">
                  <span className="min-w-0 break-words">{w.wish}</span>
                  <span className="shrink-0 rounded-full bg-sand px-2.5 py-0.5 text-[12px] text-muted">{w.country}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}
