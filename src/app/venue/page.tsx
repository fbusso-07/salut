import Link from "next/link";
import { Suspense } from "react";
import Loading from "@/components/Loading";
import CheckCode from "./CheckCode";
import { countUpcoming, getMyVenues, getMyVouchers } from "./data";

export const metadata = { title: "Venue panel — Salut" };

export default function VenueOverviewPage() {
  return (
    <div className="flex flex-col gap-10">
      <CheckCode />
      <Suspense fallback={<Loading label="Loading your numbers…" />}>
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

  return (
    <section className="flex flex-col gap-4">
      <h2 className="m-0 font-serif text-[28px] font-medium md:text-[32px]">At a glance</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="UPCOMING BOOKINGS" value={upcoming} text="Dates booked from today on" href="/venue/bookings" />
        <Stat label="VOUCHERS TO REDEEM" value={open.length} text="Not marked as used yet" href="/venue/bookings" />
        <Stat label="ACTIVE GIFTS" value={activeGifts} text="Available on Salut now" href="/venue/gifts" />
        <Stat label="UNMET WISHES" value={wishes ?? 0} text="Gifts people asked for" href="/venue/insights" />
      </div>
    </section>
  );
}

function Stat({ label, value, text, href }: { label: string; value: number; text: string; href: string }) {
  return (
    <Link href={href} className="flex flex-col gap-2 border border-line bg-white p-6 text-ink no-underline hover:border-ink">
      <div className="text-xs font-semibold tracking-[0.2em] text-gold">{label}</div>
      <div className="font-serif text-[44px] leading-none">{value}</div>
      <div className="text-sm text-muted">{text}</div>
    </Link>
  );
}
