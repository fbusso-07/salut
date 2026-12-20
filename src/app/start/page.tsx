import { MAX_COLLECT_DAYS } from "@/lib/gifts";
import Link from "next/link";
import { Suspense } from "react";
import Loading from "@/components/Loading";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import SignInButton from "@/components/SignInButton";
import StartForm from "./StartForm";
import { createClient } from "@/lib/supabase/server";
import { suggestedFriends, type Tier } from "@/lib/catalog";

// Screen 6: the organizer sets up the group gift for the item they chose.

export const metadata = { title: "Start a group gift — Salut" };

export default function StartPage(props: PageProps<"/start">) {
  return (
    <div className="min-h-screen bg-ivory text-ink">
      <SiteHeader />
      <main className="section-wrap pt-10 pb-20 md:pt-16 md:pb-28">
        <Suspense fallback={<Loading variant="form" label="Preparing your group gift" />}>
          <Start searchParams={props.searchParams} />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}

// Calm, centered message with one next action (no gift chosen yet, or not signed in)
function Gate({ eyebrow, title, text, children }: { eyebrow: string; title: string; text: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto flex max-w-[620px] flex-col items-center gap-5 py-10 text-center md:py-20">
      <div className="label-caps text-gold">{eyebrow}</div>
      <h1 className="m-0 font-serif text-[40px] leading-[1.05] font-medium md:text-[60px]">{title}</h1>
      <p className="m-0 max-w-[460px] text-[16px] leading-relaxed text-muted">{text}</p>
      <div className="mt-3 flex flex-col items-center gap-4">{children}</div>
    </div>
  );
}

// Dates for the form: today, the default deadline (two weeks) and the latest one allowed (MAX_COLLECT_DAYS)
function daysFromToday(n: number) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}

type Row = { id: string; slug: string; title: string; city: string; country: string; tier: Tier; kind: string; price_cents: number; guests: number; price_per_person_cents: number | null; min_guests: number; max_guests: number | null; photo_url: string | null };

// ?friends=8 (from the gift page's friends selector) and ?occasion=wedding (from an occasion page) prefill the form
const OCCASION_LABEL: Record<string, string> = {
  birthday: "Birthday",
  wedding: "Wedding",
  anniversary: "Anniversary",
  farewell: "Farewell",
  baby: "Baby shower",
  thanks: "Thank you",
  team: "Team gift",
};
function friendsParam(v: string | string[] | undefined) {
  const n = Number(typeof v === "string" ? v : NaN);
  return Number.isInteger(n) && n >= 2 && n <= 50 ? n : null;
}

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
      <Gate
        eyebrow="Start a group gift"
        title="First, choose the gift"
        text="Pick an experience or a piece to keep from the collection, then come back here to invite the group."
      >
        <Link href="/gifts" className="btn-primary">See the collection</Link>
        <Link href="/quiz" className="label-caps inline-flex min-h-11 items-center text-ink underline decoration-line underline-offset-[6px] hover:text-gold">
          Not sure? Ask the concierge
        </Link>
      </Gate>
    );
  }

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return (
      <Gate
        eyebrow={`Start a group gift · ${main.title}`}
        title="Sign in to start the gift"
        text="Only the organizer needs an account. Friends just open the link and chip in."
      >
        <SignInButton next={`/start?${new URLSearchParams({ item: main.slug, ...(typeof sp.friends === "string" ? { friends: sp.friends } : {}), ...(typeof sp.occasion === "string" ? { occasion: sp.occasion } : {}) }).toString()}`} label="Continue with Google" />
        <Link href={`/gifts/${main.slug}`} className="label-caps inline-flex min-h-11 items-center text-muted no-underline hover:text-ink">
          ← Back to the gift
        </Link>
      </Gate>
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

  const deadline = daysFromToday(14);

  return (
    <div className="flex flex-col gap-12 md:gap-16">
      <header className="flex max-w-[720px] flex-col gap-5">
        <div className="label-caps text-gold">Start a group gift</div>
        <h1 className="m-0 font-serif text-[44px] leading-[1.02] font-medium md:text-[72px]">Set it up in one minute</h1>
        <p className="m-0 max-w-[540px] text-[16px] leading-relaxed text-muted md:text-[17px]">
          A few short steps. Then you share one link, friends chip in, and Salut takes care of the rest.
        </p>
      </header>
      <StartForm
        main={main}
        alternatives={(alts ?? []) as Row[]}
        defaultDeadline={deadline}
        today={daysFromToday(0)}
        maxDeadline={daysFromToday(MAX_COLLECT_DAYS)}
        defaultPeople={friendsParam(sp.friends) ?? suggestedFriends(main.price_cents)}
        defaultOccasion={OCCASION_LABEL[typeof sp.occasion === "string" ? sp.occasion : ""] ?? "Birthday"}
      />
    </div>
  );
}
