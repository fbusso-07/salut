import Link from "next/link";
import { Suspense } from "react";
import Loading from "@/components/Loading";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import PhotoBox from "@/components/PhotoBox";
import SignInButton from "@/components/SignInButton";
import TierBadge from "@/components/TierBadge";
import StartForm from "./StartForm";
import { createClient } from "@/lib/supabase/server";
import { formatUSD, type Tier } from "@/lib/catalog";

// Screen 6: the organizer sets up the group gift for the item they chose.

export const metadata = { title: "Start a group gift — Salut" };

export default function StartPage(props: PageProps<"/start">) {
  return (
    <div className="min-h-screen bg-ivory text-ink">
      <SiteHeader />
      <main className="mx-auto w-full max-w-[1080px] px-8 pt-4 pb-20">
        <Suspense fallback={<Loading label="Loading…" />}>
          <Start searchParams={props.searchParams} />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}

// Default deadline: two weeks from today
function twoWeeksFromToday() {
  const d = new Date();
  d.setDate(d.getDate() + 14);
  return d.toISOString().slice(0, 10);
}

type Row = { id: string; slug: string; title: string; city: string; country: string; tier: Tier; kind: string; price_cents: number; guests: number; price_per_person_cents: number | null; min_guests: number; max_guests: number | null; photo_url: string | null };

async function Start({ searchParams }: { searchParams: PageProps<"/start">["searchParams"] }) {
  const sp = await searchParams;
  const itemSlug = typeof sp.item === "string" ? sp.item : "";
  const supabase = await createClient();

  const { data: main } = await supabase
    .from("catalog_items")
    .select("id, slug, title, city, country, tier, kind, price_cents, guests, price_per_person_cents, min_guests, max_guests, photo_url")
    .eq("slug", itemSlug)
    .eq("active", true)
    .maybeSingle<Row>();

  if (!main) {
    return (
      <div className="flex flex-col items-start gap-4 pt-8">
        <h1 className="m-0 font-serif text-[44px] font-medium">First, choose the gift</h1>
        <Link href="/gifts" className="rounded-full bg-forest px-[30px] py-[18px] text-ivory no-underline">See the collection</Link>
      </div>
    );
  }

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return (
      <div className="flex flex-col items-start gap-4 pt-8">
        <h1 className="m-0 font-serif text-[44px] font-medium">Sign in to start the gift</h1>
        <p className="m-0 text-muted">Only the organizer needs an account. Friends just open the link and pay.</p>
        <SignInButton next={`/start?item=${main.slug}`} label="Continue with Google" />
      </div>
    );
  }

  // Vote options: same country and kind. The form keeps only those within ±20% of the price
  // for the chosen number of people, so friends' amounts don't change.
  const { data: alts } = await supabase
    .from("catalog_items")
    .select("id, slug, title, city, country, tier, kind, price_cents, guests, price_per_person_cents, min_guests, max_guests, photo_url")
    .eq("active", true)
    .eq("country", main.country)
    .eq("kind", main.kind)
    .neq("id", main.id)
    .order("price_cents");

  const deadline = twoWeeksFromToday();

  return (
    <div className="flex flex-wrap gap-12">
      <aside className="flex min-w-0 flex-[1_1_300px] flex-col gap-3 self-start border border-line bg-white">
        <PhotoBox src={main.photo_url} label={main.title} className="h-[220px]" />
        <div className="flex flex-col gap-2 p-5">
          <div className="text-xs font-semibold text-gold"><TierBadge tier={main.tier} /></div>
          <div className="font-serif text-[28px] leading-tight">{main.title}</div>
          <div className="text-sm text-muted">{main.city} · from {formatUSD(main.price_cents)} for {main.guests === 1 ? "1 person" : `${main.guests} people`}, all-inclusive</div>
          <Link href="/gifts" className="text-sm text-muted">Change gift</Link>
        </div>
      </aside>
      <div className="flex min-w-0 flex-[2_1_440px] flex-col gap-6">
        <div>
          <div className="text-xs font-semibold tracking-[0.24em] text-gold">START A GROUP GIFT</div>
          <h1 className="mt-3 mb-0 font-serif text-[44px] leading-[1.05] font-medium">Set it up in one minute</h1>
        </div>
        <StartForm
          main={main}
          alternatives={(alts ?? []) as Row[]}
          defaultDeadline={deadline}
        />
      </div>
    </div>
  );
}
