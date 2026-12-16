import Link from "next/link";
import { Suspense } from "react";
import Loading from "@/components/Loading";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { getPublicMoments } from "@/lib/socialData";
import { MomentsGrid } from "@/components/social/ui";

// Moments: photos recipients chose to share publicly after their experience.

export const metadata = { title: "Moments — Salut", description: "Real experiences, gifted together. Photos shared by the people who received them." };

export default function MomentsPage() {
  return (
    <div className="min-h-screen bg-ivory text-ink">
      <SiteHeader />
      <main className="mx-auto w-full max-w-[1240px] px-6 pt-6 pb-20 md:px-8">
        <header className="mb-10 flex flex-col gap-3">
          <div className="text-xs font-semibold tracking-[0.24em] text-gold">MOMENTS</div>
          <h1 className="m-0 font-serif text-[44px] leading-[1.05] font-medium md:text-[60px]">Gifted together, lived for real</h1>
          <p className="m-0 max-w-[560px] leading-normal text-muted">After their experience, recipients can share a photo with the friends who made it happen. These are the ones they chose to make public.</p>
        </header>
        <Suspense fallback={<Loading label="Loading Moments…" />}>
          <Feed />
        </Suspense>
        <p className="mt-12 max-w-[620px] border-t border-line pt-6 text-xs leading-relaxed text-muted">
          Privacy: only the person who received the gift can post a Moment, only after the experience, and they choose who sees it: everyone, only the friends who gifted it, or just them.
          We show first names only and never how much anyone paid.
        </p>
      </main>
      <SiteFooter />
    </div>
  );
}

async function Feed() {
  const moments = await getPublicMoments(48);
  if (moments.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 border border-dashed border-line bg-white/60 px-6 py-16 text-center">
        <p className="m-0 font-serif text-[28px] leading-tight">The first Moments are on their way</p>
        <p className="m-0 max-w-[420px] text-sm text-muted">Start a group gift today and the next one could be yours.</p>
        <Link href="/gifts" className="mt-2 rounded-full bg-forest px-6 py-3 text-sm text-ivory no-underline hover:bg-ink">Choose a gift</Link>
      </div>
    );
  }
  return <MomentsGrid moments={moments} cols={3} />;
}
