import Link from "next/link";
import { Suspense } from "react";
import Loading from "@/components/Loading";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { NavLinks, SignInPrompt, type NavItem } from "../account/AccountNav";
import { getMyVenues } from "./data";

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
    <div className="min-h-screen bg-ivory text-ink">
      <SiteHeader />
      <main className="mx-auto w-full max-w-[1240px] px-6 pt-6 pb-20 md:px-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="text-xs font-semibold tracking-[0.24em] text-gold">FOR VENUES</div>
            <h1 className="mt-3 mb-0 font-serif text-[40px] leading-[1.05] font-medium md:text-[56px]">Venue panel</h1>
          </div>
          <Link href="/account" className="pb-2 text-sm text-muted no-underline hover:text-ink">← My account</Link>
        </div>
        <Suspense fallback={<Loading label="Loading your venues…" />}>
          <VenueShell>{props.children}</VenueShell>
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}

async function VenueShell({ children }: { children: React.ReactNode }) {
  const { user, venues } = await getMyVenues();
  if (!user) {
    return (
      <div className="pt-10">
        <SignInPrompt title="Sign in to manage your venue" text="Check codes at the door, follow bookings and keep your gifts up to date." />
      </div>
    );
  }
  if (venues.length === 0) {
    return (
      <div className="mt-10 max-w-[560px] border border-line bg-white p-6 md:p-8">
        <p className="m-0 font-serif text-[24px] leading-tight">Your account doesn&apos;t manage a venue yet.</p>
        <p className="mt-2 mb-0 text-muted">Write to us to list your experience. Listing on Salut is free.</p>
      </div>
    );
  }
  return (
    <div className="mt-6 flex flex-col gap-10">
      <NavLinks items={TABS} variant="tabs" root="/venue" />
      <div className="min-w-0">{children}</div>
    </div>
  );
}
