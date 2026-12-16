import Link from "next/link";
import { Suspense } from "react";
import { formatBooking } from "@/lib/booking";
import { peopleLabel } from "@/lib/catalog";
import CheckCode from "./CheckCode";
import { countUpcoming, getMyVenues, getMyVouchers, nextBookings } from "./data";
import { Kpi, focusRing } from "./ui";

export const metadata = { title: "Venue panel — Salut" };

export default function VenueOverviewPage() {
  return (
    <div className="flex flex-col gap-12 md:gap-14">
      <CheckCode />
      <Suspense fallback={<CountsSkeleton />}>
        <Counts />
      </Suspense>
    </div>
  );
}

async function Counts() {
  const { supabase, user, venues } = await getMyVenues();
  if (!user || !venues.length) return null; // the layout shows the sign-in / no-venue message

  const [vouchers, { count: wishes }] = await Promise.all([
    getMyVouchers(),
    supabase.from("unmet_wishes").select("wish", { count: "exact", head: true }),
  ]);
  const open = vouchers.filter((v) => v.status !== "redeemed");
  const upcoming = countUpcoming(open);
  const activeGifts = venues.reduce((n, v) => n + v.catalog_items.filter((i) => i.active).length, 0);
  const next = nextBookings(vouchers);

  return (
    <div className="flex flex-col gap-12 md:gap-14">
      <section aria-labelledby="glance-title" className="flex flex-col gap-5">
        <h2 id="glance-title" className="m-0 label-caps text-gold">At a glance</h2>
        <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
          <Kpi label="Upcoming" value={upcoming} text="Dates booked from today on" href="/venue/bookings" />
          <Kpi label="To redeem" value={open.length} text="Vouchers not used yet" href="/venue/bookings" />
          <Kpi label="Live gifts" value={activeGifts} text="Available on Salut now" href="/venue/gifts" />
          <Kpi label="Wishes" value={wishes ?? 0} text="Gifts people asked for" href="/venue/insights" />
        </div>
      </section>

      <section aria-labelledby="next-title" className="flex flex-col gap-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="next-title" className="m-0 font-serif text-[28px] leading-[1.05] font-medium md:text-[34px]">Next bookings</h2>
          <Link href="/venue/bookings" className={`inline-flex min-h-[44px] items-center text-[14px] text-forest underline decoration-line underline-offset-4 hover:decoration-forest ${focusRing}`}>
            All bookings
          </Link>
        </div>
        {next.length ? (
          <ul className="m-0 flex list-none flex-col divide-y divide-line border border-line bg-white p-0">
            {next.map((v) => (
              <li key={v.id} className="flex flex-col gap-1.5 p-4 md:grid md:grid-cols-[210px_1fr_auto] md:items-center md:gap-6 md:px-6 md:py-5">
                <span className="text-[14px] font-medium text-forest">{formatBooking(v.booking_at!, "medium")}</span>
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className="font-serif text-[21px] leading-tight break-words">{v.group_gifts?.recipient_name}</span>
                  <span className="text-[13px] text-muted">
                    {v.catalog_items?.title}
                    {v.guests ? ` · ${peopleLabel(v.guests)}` : ""}
                  </span>
                </span>
                <span className="font-mono text-[12px] tracking-[0.08em] text-muted">{v.code}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="m-0 border border-line bg-white px-6 py-8 text-[15px] text-muted">No dates booked yet. As soon as a guest books, it shows up here.</p>
        )}
      </section>
    </div>
  );
}

function CountsSkeleton() {
  return (
    <div role="status" className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="h-[150px] animate-pulse border border-line bg-white" />
      ))}
      <span className="sr-only">Loading your numbers…</span>
    </div>
  );
}
