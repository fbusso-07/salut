import { Suspense } from "react";
import Loading from "@/components/Loading";
import { formatBooking } from "@/lib/booking";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import PhotoBox from "@/components/PhotoBox";
import PhotoUploader from "@/components/PhotoUploader";
import SignInButton from "@/components/SignInButton";
import TierBadge from "@/components/TierBadge";
import { createClient } from "@/lib/supabase/server";
import { formatUSD, type Tier } from "@/lib/catalog";
import { AddItemForm, EditItemForm, VenueContactForm } from "./VenueForms";
import { markRedeemed } from "./actions";
import CheckCode from "./CheckCode";

// Venue panel: a spa, restaurant or shop manages its gifts (publish, edit, pause, photos in Supabase Storage)
// and sees its bookings and vouchers.

export const metadata = { title: "Venue panel — Salut" };

type VenueRow = {
  id: string;
  name: string;
  city: string;
  address: string | null;
  phone: string | null;
  catalog_items: { id: string; title: string; description: string; active: boolean; price_per_person_cents: number | null; max_guests: number | null; tier: Tier; price_cents: number; photo_url: string | null }[];
};

export default function VenuePage() {
  return (
    <div className="min-h-screen bg-ivory text-ink">
      <SiteHeader />
      <main className="mx-auto w-full max-w-[1240px] px-8 pt-6 pb-20">
        <div className="text-xs font-semibold tracking-[0.24em] text-gold">FOR VENUES</div>
        <h1 className="mt-3 mb-2 font-serif text-[44px] leading-[1.05] font-medium md:text-[56px]">Venue panel</h1>
        <p className="m-0 max-w-[560px] leading-normal text-muted">
          Listing on Salut is free. Add great photos: they are the first thing a group looks at.
        </p>
        <Suspense fallback={<Loading label="Loading your venues…" />}>
          <Venues />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}

async function Venues() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return (
      <div className="mt-10 flex flex-col items-start gap-4">
        <p className="m-0">Sign in to manage your venue.</p>
        <SignInButton next="/venue" label="Continue with Google" />
      </div>
    );
  }

  const { data } = await supabase
    .from("venues")
    .select("id, name, city, address, phone, catalog_items(id, title, description, active, price_per_person_cents, max_guests, tier, price_cents, photo_url)")
    .eq("owner_id", user.id)
    .order("name");
  const venues = (data ?? []) as VenueRow[];

  if (venues.length === 0) {
    return <p className="mt-10 text-muted">Your account doesn&apos;t manage a venue yet. Write to us to list your experience.</p>;
  }

  // Bookings: vouchers for this venue's items (security rules only return this venue's)
  const { data: vouchers } = await supabase
    .from("vouchers")
    .select("id, code, status, booking_at, booking_ref, extra_credit_cents, guests, catalog_items!vouchers_item_id_fkey(title), group_gifts(recipient_name)")
    .in("item_id", (venues ?? []).flatMap((v) => v.catalog_items.map((i) => i.id)))
    .order("booking_at", { ascending: true, nullsFirst: false });

  // Demand data from the AI concierge: what people asked for that Salut doesn't offer yet
  const { data: wishes } = await supabase.from("unmet_wishes").select("wish, country, created_at").order("created_at", { ascending: false }).limit(20);

  return (
    <div className="mt-10 flex flex-col gap-12">
      <CheckCode />

      <section>
        <h2 className="m-0 font-serif text-[32px] font-medium">Bookings and vouchers</h2>
        {!vouchers?.length ? (
          <p className="text-muted">No vouchers yet. They appear here as soon as a group completes a gift.</p>
        ) : (
          <div className="mt-4 overflow-x-auto border border-line bg-white">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="bg-sand text-xs tracking-[0.12em] text-muted">
                <tr><th className="px-4 py-3">CODE</th><th className="px-4 py-3">GIFT</th><th className="px-4 py-3">FOR</th><th className="px-4 py-3">PEOPLE</th><th className="px-4 py-3">DATE</th><th className="px-4 py-3">BOOKING NO.</th><th className="px-4 py-3">CREDIT</th><th className="px-4 py-3">STATUS</th></tr>
              </thead>
              <tbody>
                {vouchers.map((v) => (
                  <tr key={v.id} className="border-t border-line">
                    <td className="px-4 py-3 font-mono">{v.code}</td>
                    <td className="px-4 py-3">{(v.catalog_items as unknown as { title: string } | null)?.title}</td>
                    <td className="px-4 py-3">{(v.group_gifts as unknown as { recipient_name: string } | null)?.recipient_name}</td>
                    <td className="px-4 py-3">{v.guests ?? "—"}</td>
                    <td className="px-4 py-3">{v.booking_at ? formatBooking(v.booking_at, "medium") : <span className="text-muted">Not booked yet</span>}</td>
                    <td className="px-4 py-3 font-mono">{v.booking_ref ?? "—"}</td>
                    <td className="px-4 py-3">{v.extra_credit_cents > 0 ? formatUSD(v.extra_credit_cents) : "—"}</td>
                    <td className="px-4 py-3">
                      {v.status === "redeemed" ? (
                        <span className="text-forest">Redeemed ✓</span>
                      ) : (
                        <form action={markRedeemed}>
                          <input type="hidden" name="id" value={v.id} />
                          <button type="submit" className="cursor-pointer rounded-full border border-ink bg-transparent px-3 py-1 text-xs hover:bg-ink hover:text-ivory">Mark as used</button>
                        </form>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {!!wishes?.length && (
        <section className="border border-line bg-sand p-6">
          <h2 className="m-0 font-serif text-[28px] font-medium">What people are asking for</h2>
          <p className="mt-1 mb-4 text-sm text-muted">Gifts the AI concierge was asked for that Salut doesn&apos;t offer yet. A good list of venues to add next.</p>
          <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
            {wishes.map((w, i) => (
              <li key={i} className="rounded-full border border-line bg-white px-4 py-2 text-sm">{w.wish} <span className="text-muted">· {w.country}</span></li>
            ))}
          </ul>
        </section>
      )}
      {venues.map((v) => (
        <section key={v.id}>
          <h2 className="m-0 font-serif text-[32px] font-medium">{v.name}</h2>
          <div className="mb-4 text-sm text-muted">{v.city}</div>
          <VenueContactForm id={v.id} address={v.address} phone={v.phone} />
          <div className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-5">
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
