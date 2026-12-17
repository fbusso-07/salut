import Link from "next/link";
import { Suspense } from "react";
import VenueHeader, { VenueFooter } from "@/components/VenueHeader";
import { NavLinks, SignInPrompt, type NavItem } from "../account/AccountNav";
import { getMyVenues } from "./data";
import { focusRing } from "./ui";

// Venue panel: a spa, restaurant or shop manages its gifts (publish, edit, pause, photos in Supabase Storage)
// and sees its bookings and vouchers. Each section is its own tab.

export const metadata = { title: "Venue panel — Salut" };

const TABS: NavItem[] = [
  { href: "/venue", label: "Overview" },
  { href: "/venue/bookings", label: "Bookings" },
  { href: "/venue/gifts", label: "Gifts" },
  { href: "/venue/insights", label: "Insights" },
  { href: "/venue/settings", label: "Settings" },
];

export default function VenueLayout(props: LayoutProps<"/venue">) {
  return (
    <div className="flex min-h-screen flex-col bg-ivory text-ink">
      <VenueHeader />
      <main className="section-wrap w-full flex-1 pt-8 pb-24 md:pt-12">
        <Suspense fallback={<ShellSkeleton />}>
          <VenueShell>{props.children}</VenueShell>
        </Suspense>
      </main>
      <VenueFooter />
    </div>
  );
}

function BackLink() {
  return (
    <Link href="/account" className={`inline-flex min-h-[44px] items-center gap-1.5 text-[14px] text-muted no-underline hover:text-ink ${focusRing}`}>
      <span aria-hidden="true">←</span> My account
    </Link>
  );
}

async function VenueShell({ children }: { children: React.ReactNode }) {
  const { user, venues } = await getMyVenues();
  if (!user) {
    return (
      <div className="py-6 md:py-10">
        <SignInPrompt title="Sign in to manage your venue" text="Check codes at the door, follow bookings and keep your gifts up to date." />
      </div>
    );
  }
  if (venues.length === 0) {
    return (
      <div className="flex flex-col gap-8">
        <BackLink />
        <div className="mx-auto flex max-w-[560px] flex-col items-center gap-4 border border-line bg-white px-6 py-14 text-center md:px-12">
          <div className="label-caps text-gold">Venue panel</div>
          <p className="m-0 font-serif text-[30px] leading-[1.1] md:text-[36px]">Your account doesn&apos;t manage a venue yet.</p>
          <p className="m-0 max-w-[400px] text-[15px] leading-relaxed text-muted">Apply in two minutes and we&apos;ll set up your panel. Listing on Salut is free.</p>
          <Link href="/venues/apply" className="btn-primary mt-2">Apply to list your venue</Link>
        </div>
      </div>
    );
  }

  const title = venues.length === 1 ? venues[0].name : `${venues.length} venues`;
  const subtitle = venues.length === 1 ? venues[0].city : venues.map((v) => v.name).join(" · ");
  const items = venues.reduce((n, v) => n + v.catalog_items.length, 0);

  return (
    <div className="flex flex-col gap-8 md:gap-10">
      <header className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="label-caps text-gold">Venue panel</div>
        </div>
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div className="flex min-w-0 items-center gap-4 md:gap-5">
            <span aria-hidden="true" className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-forest font-serif text-[26px] text-gold-light md:h-16 md:w-16 md:text-[30px]">
              {title.charAt(0).toUpperCase()}
            </span>
            <div className="flex min-w-0 flex-col gap-1">
              <h1 className="m-0 font-serif text-[34px] leading-[1.02] font-medium break-words md:text-[52px]">{title}</h1>
              <p className="m-0 text-[14px] text-muted">
                {subtitle}
                <span aria-hidden="true" className="px-1.5 text-gold">·</span>
                {items} {items === 1 ? "gift" : "gifts"} listed
              </p>
            </div>
          </div>
        </div>
        <NavLinks items={TABS} variant="tabs" root="/venue" />
      </header>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

function ShellSkeleton() {
  return (
    <div role="status" className="flex flex-col gap-8">
      <div className="h-3 w-28 animate-pulse rounded bg-sand" />
      <div className="flex items-center gap-4">
        <div className="h-14 w-14 animate-pulse rounded-full bg-sand md:h-16 md:w-16" />
        <div className="h-10 w-2/3 max-w-[420px] animate-pulse rounded bg-sand" />
      </div>
      <div className="h-12 w-full animate-pulse border-b border-line" />
      <div className="h-[260px] w-full animate-pulse bg-sand" />
      <span className="sr-only">Loading your venue panel…</span>
    </div>
  );
}
