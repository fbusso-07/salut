import Link from "next/link";
import { getPublicMoments } from "@/lib/socialData";
import { MomentsGrid } from "./ui";

// The latest public Moments (photos recipients shared after their gift). Async: put it inside <Suspense>.
export default async function MomentsStrip({ limit = 4 }: { limit?: number }) {
  const moments = await getPublicMoments(limit);
  if (moments.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 border border-dashed border-line bg-white/60 px-6 py-12 text-center">
        <div className="text-xs font-semibold tracking-[0.24em] text-gold">MOMENTS</div>
        <p className="m-0 font-serif text-[26px] leading-tight">The first Moments are on their way</p>
        <p className="m-0 max-w-[420px] text-sm text-muted">After their experience, recipients can share a photo of the day with the friends who made it happen.</p>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-5">
      <MomentsGrid moments={moments} cols={4} />
      <Link href="/moments" className="w-fit self-center text-sm text-forest underline-offset-4 hover:underline">See all Moments →</Link>
    </div>
  );
}
