import { Suspense } from "react";
import Loading from "@/components/Loading";
import { formatBooking } from "@/lib/booking";
import { formatUSD } from "@/lib/catalog";
import { markRedeemed } from "../actions";
import { getMyVenues, getMyVouchers } from "../data";

export const metadata = { title: "Bookings — Venue panel — Salut" };

export default function VenueBookingsPage() {
  return (
    <section className="flex flex-col gap-4">
      <div>
        <h2 className="m-0 font-serif text-[28px] font-medium md:text-[32px]">Bookings and vouchers</h2>
        <p className="mt-1 mb-0 text-sm text-muted">Every voucher for your gifts, with the date the guest booked.</p>
      </div>
      <Suspense fallback={<Loading label="Loading bookings…" />}>
        <Bookings />
      </Suspense>
    </section>
  );
}

async function Bookings() {
  const { user, venues } = await getMyVenues();
  if (!user || !venues.length) return null; // the layout shows the sign-in / no-venue message
  const vouchers = await getMyVouchers();

  if (!vouchers.length) {
    return <p className="m-0 text-muted">No vouchers yet. They appear here as soon as a group completes a gift.</p>;
  }
  return (
    <div className="overflow-x-auto border border-line bg-white">
      <table className="w-full border-collapse text-left text-sm">
        <thead className="bg-sand text-xs tracking-[0.12em] text-muted">
          <tr><th className="px-4 py-3">CODE</th><th className="px-4 py-3">GIFT</th><th className="px-4 py-3">FOR</th><th className="px-4 py-3">PEOPLE</th><th className="px-4 py-3">DATE</th><th className="px-4 py-3">BOOKING NO.</th><th className="px-4 py-3">CREDIT</th><th className="px-4 py-3">STATUS</th></tr>
        </thead>
        <tbody>
          {vouchers.map((v) => (
            <tr key={v.id} className="border-t border-line">
              <td className="px-4 py-3 font-mono whitespace-nowrap">{v.code}</td>
              <td className="px-4 py-3">{v.catalog_items?.title}</td>
              <td className="px-4 py-3">{v.group_gifts?.recipient_name}</td>
              <td className="px-4 py-3">{v.guests ?? "—"}</td>
              <td className="px-4 py-3">{v.booking_at ? formatBooking(v.booking_at, "medium") : <span className="text-muted">Not booked yet</span>}</td>
              <td className="px-4 py-3 font-mono">{v.booking_ref ?? "—"}</td>
              <td className="px-4 py-3">{v.extra_credit_cents > 0 ? formatUSD(v.extra_credit_cents) : "—"}</td>
              <td className="px-4 py-3">
                {v.status === "redeemed" ? (
                  <span className="whitespace-nowrap text-forest">Redeemed ✓</span>
                ) : (
                  <form action={markRedeemed}>
                    <input type="hidden" name="id" value={v.id} />
                    <button type="submit" className="cursor-pointer rounded-full border border-ink bg-transparent px-3 py-1 text-xs whitespace-nowrap hover:bg-ink hover:text-ivory">Mark as used</button>
                  </form>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
