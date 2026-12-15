import { Suspense } from "react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import PhotoBox from "@/components/PhotoBox";
import PhotoUploader from "@/components/PhotoUploader";
import SignInButton from "@/components/SignInButton";
import TierBadge from "@/components/TierBadge";
import { createClient } from "@/lib/supabase/server";
import { formatUSD, type Tier } from "@/lib/catalog";

// Venue panel: a spa, restaurant or shop manages its items. Step 3: upload photos (Supabase Storage).
// Step 7 adds bookings and vouchers here.

export const metadata = { title: "Venue panel — Salut" };

type VenueRow = {
  id: string;
  name: string;
  city: string;
  catalog_items: { id: string; title: string; tier: Tier; price_cents: number; photo_url: string | null }[];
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
        <Suspense fallback={<p className="mt-10 text-muted">Loading your venues…</p>}>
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
    .select("id, name, city, catalog_items(id, title, tier, price_cents, photo_url)")
    .eq("owner_id", user.id)
    .order("name");
  const venues = (data ?? []) as VenueRow[];

  if (venues.length === 0) {
    return <p className="mt-10 text-muted">Your account doesn&apos;t manage a venue yet. Write to us to list your experience.</p>;
  }

  return (
    <div className="mt-10 flex flex-col gap-12">
      {venues.map((v) => (
        <section key={v.id}>
          <h2 className="m-0 font-serif text-[32px] font-medium">{v.name}</h2>
          <div className="mb-4 text-sm text-muted">{v.city}</div>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-5">
            {v.catalog_items.map((item) => (
              <div key={item.id} className="flex flex-col border border-line bg-white">
                <PhotoBox src={item.photo_url} label={item.title} className="h-[170px]" />
                <div className="flex flex-col gap-2 p-4">
                  <div className="text-xs font-semibold text-gold"><TierBadge tier={item.tier} withTagline={false} /></div>
                  <div className="font-serif text-[22px] leading-tight">{item.title}</div>
                  <div className="text-sm text-muted">{formatUSD(item.price_cents)}</div>
                  <PhotoUploader itemId={item.id} />
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
