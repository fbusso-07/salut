import { Suspense } from "react";
import { formatBooking } from "@/lib/booking";
import { formatUSD } from "@/lib/catalog";
import { markRedeemed } from "../actions";
import { getMyVenues, getMyVouchers, type VoucherRow } from "../data";
import { EmptyState, PanelHeading, PanelSkeleton, StatusPill, btnSmallOutline, voucherKind } from "../ui";

export const metadata = { title: "Bookings — Venue panel — Salut" };

export default function VenueBookingsPage() {
  return (
    <section className="flex flex-col gap-8">
      <PanelHeading eyebrow="Bookings" title="Bookings and vouchers" text="Every voucher for your gifts, with the date the guest booked." />
      <Suspense fallback={<PanelSkeleton label="Loading bookings…" rows={4} />}>
        <Bookings />
      </Suspense>
    </section>
  );
}

function MarkUsed({ id }: { id: string }) {
  return (
    <form action={markRedeemed}>
      <input type="hidden" name="id" value={id} />
      <button type="submit" className={`${btnSmallOutline} whitespace-nowrap`}>Mark as used</button>
    </form>
  );
}

async function Bookings() {
  const { user, venues } = await getMyVenues();
  if (!user || !venues.length) return null; // the layout shows the sign-in / no-venue message
  const vouchers = await getMyVouchers();

  if (!vouchers.length) {
    return <EmptyState title="No vouchers yet" text="They appear here as soon as a group completes one of your gifts." />;
  }

  const redeemed = vouchers.filter((v) => v.status === "redeemed").length;
  const booked = vouchers.filter((v) => v.status !== "redeemed" && v.booking_at).length;
  const waiting = vouchers.length - redeemed - booked;

  return (
    <div className="flex flex-col gap-5">
      <p className="m-0 flex flex-wrap gap-x-5 gap-y-1 text-[14px] text-muted">
        <span><b className="font-medium text-ink tabular-nums">{vouchers.length}</b> vouchers</span>
        <span><b className="font-medium text-ink tabular-nums">{booked}</b> booked</span>
        <span><b className="font-medium text-ink tabular-nums">{waiting}</b> without a date</span>
        <span><b className="font-medium text-ink tabular-nums">{redeemed}</b> used</span>
      </p>

      {/* Phone and tablet: one card per voucher */}
      <ul className="m-0 flex list-none flex-col gap-3 p-0 lg:hidden">
        {vouchers.map((v) => (
          <li key={v.id} className="flex flex-col gap-4 border border-line bg-white p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 flex-col gap-1">
                <span className="font-serif text-[22px] leading-tight break-words">{v.group_gifts?.recipient_name}</span>
                <span className="text-[14px] text-muted">{v.catalog_items?.title}</span>
              </div>
              <StatusPill kind={voucherKind(v)} />
            </div>
            <dl className="m-0 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-line pt-4 text-[14px]">
              <Detail label="Date" value={v.booking_at ? formatBooking(v.booking_at, "medium") : "Not booked yet"} wide />
              <Detail label="Code" value={v.code} mono />
              <Detail label="Booking no." value={v.booking_ref ?? "—"} mono />
              <Detail label="People" value={v.guests ? String(v.guests) : "—"} />
              <Detail label="Extra credit" value={v.extra_credit_cents > 0 ? formatUSD(v.extra_credit_cents) : "—"} />
            </dl>
            {v.status !== "redeemed" && <MarkUsed id={v.id} />}
          </li>
        ))}
      </ul>

      {/* Desktop: a readable table */}
      <div className="hidden overflow-x-auto border border-line bg-white lg:block">
        <table className="w-full border-collapse text-left text-[14px]">
          <thead>
            <tr className="border-b border-line text-[11px] font-semibold tracking-[0.14em] text-muted uppercase">
              <th scope="col" className="px-5 py-4 font-semibold">Guest</th>
              <th scope="col" className="px-5 py-4 font-semibold">Date</th>
              <th scope="col" className="px-5 py-4 font-semibold">People</th>
              <th scope="col" className="px-5 py-4 font-semibold">Code</th>
              <th scope="col" className="px-5 py-4 font-semibold">Booking no.</th>
              <th scope="col" className="px-5 py-4 font-semibold">Credit</th>
              <th scope="col" className="px-5 py-4 font-semibold">Status</th>
              <th scope="col" className="px-5 py-4 font-semibold"><span className="sr-only">Action</span></th>
            </tr>
          </thead>
          <tbody>
            {vouchers.map((v) => (
              <Row key={v.id} v={v} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Row({ v }: { v: VoucherRow }) {
  return (
    <tr className="border-t border-line align-middle transition-colors first:border-t-0 hover:bg-ivory">
      <td className="px-5 py-4">
        <div className="font-medium">{v.group_gifts?.recipient_name}</div>
        <div className="text-[13px] text-muted">{v.catalog_items?.title}</div>
      </td>
      <td className="px-5 py-4 whitespace-nowrap">{v.booking_at ? formatBooking(v.booking_at, "medium") : <span className="text-muted">Not booked yet</span>}</td>
      <td className="px-5 py-4 tabular-nums">{v.guests ?? "—"}</td>
      <td className="px-5 py-4 font-mono text-[13px] whitespace-nowrap">{v.code}</td>
      <td className="px-5 py-4 font-mono text-[13px] whitespace-nowrap">{v.booking_ref ?? "—"}</td>
      <td className="px-5 py-4 tabular-nums">{v.extra_credit_cents > 0 ? formatUSD(v.extra_credit_cents) : "—"}</td>
      <td className="px-5 py-4"><StatusPill kind={voucherKind(v)} /></td>
      <td className="px-5 py-3 text-right">{v.status !== "redeemed" && <MarkUsed id={v.id} />}</td>
    </tr>
  );
}

function Detail({ label, value, mono = false, wide = false }: { label: string; value: string; mono?: boolean; wide?: boolean }) {
  return (
    <div className={`flex min-w-0 flex-col gap-0.5 ${wide ? "col-span-2" : ""}`}>
      <dt className="text-[12px] text-muted">{label}</dt>
      <dd className={`m-0 break-words ${mono ? "font-mono text-[13px]" : ""}`}>{value}</dd>
    </div>
  );
}
