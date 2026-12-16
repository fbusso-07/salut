import Link from "next/link";
import { Suspense } from "react";
import Loading from "@/components/Loading";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import SignInButton from "@/components/SignInButton";
import { createClient } from "@/lib/supabase/server";
import { formatUSD } from "@/lib/catalog";
import { formatDeadline } from "@/lib/giftData";

export const metadata = { title: "My gifts — Salut" };

export default function MyGiftsPage() {
  return (
    <div className="min-h-screen bg-ivory text-ink">
      <SiteHeader />
      <main className="mx-auto w-full max-w-[820px] px-6 pt-2 pb-20">
        <h1 className="font-serif text-[44px] font-medium">My gifts</h1>
        <Suspense fallback={<Loading label="Loading…" />}>
          <List />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}

const STATUS: Record<string, string> = { collecting: "Collecting", funded: "Fully funded", redeemed: "Enjoyed", cancelled: "Cancelled" };

async function List() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return <SignInButton next="/my-gifts" label="Continue with Google" />;

  const { data } = await supabase
    .from("group_gifts")
    .select("slug, recipient_name, occasion, deadline, goal_cents, status")
    .eq("organizer_id", user.id)
    .order("created_at", { ascending: false });

  if (!data?.length) {
    return (
      <div className="flex flex-col items-start gap-4">
        <p className="m-0 text-muted">You haven&apos;t started a group gift yet.</p>
        <Link href="/gifts" className="rounded-full bg-forest px-6 py-3 text-ivory no-underline">Choose a gift</Link>
      </div>
    );
  }
  return (
    <ul className="m-0 flex list-none flex-col gap-3 p-0">
      {data.map((g) => (
        <li key={g.slug}>
          <Link href={`/g/${g.slug}/manage`} className="flex justify-between gap-4 border border-line bg-white px-5 py-4 text-ink no-underline hover:border-ink">
            <span>
              <span className="font-serif text-[22px]">{g.recipient_name}&apos;s {g.occasion?.toLowerCase() ?? "gift"}</span>
              <span className="block text-sm text-muted">Until {formatDeadline(g.deadline)} · {formatUSD(g.goal_cents)}</span>
            </span>
            <span className="self-center text-sm text-forest">{STATUS[g.status]}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
