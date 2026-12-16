import Link from "next/link";
import { Suspense } from "react";
import Loading from "@/components/Loading";
import { getAccount } from "./data";

export const metadata = { title: "My account — Salut" };

export default function AccountPage() {
  return (
    <Suspense fallback={<Loading label="Loading…" />}>
      <Overview />
    </Suspense>
  );
}

async function Overview() {
  const { supabase, user } = await getAccount();
  if (!user) return null; // the layout shows the sign-in prompt

  const [{ data: profile }, { count: active }, { count: funded }] = await Promise.all([
    supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle(),
    supabase.from("group_gifts").select("id", { count: "exact", head: true }).eq("organizer_id", user.id).eq("status", "collecting"),
    supabase.from("group_gifts").select("id", { count: "exact", head: true }).eq("organizer_id", user.id).in("status", ["funded", "redeemed"]),
  ]);
  const fullName = (profile?.full_name as string | null) ?? (user.user_metadata?.full_name as string | undefined) ?? "";
  const firstName = fullName.trim().split(/\s+/)[0];

  return (
    <div className="flex flex-col gap-10">
      <header className="flex flex-col gap-3">
        <div className="text-xs font-semibold tracking-[0.24em] text-gold">MY ACCOUNT</div>
        <h1 className="m-0 font-serif text-[40px] leading-[1.05] font-medium md:text-[52px]">
          {firstName ? `Welcome back, ${firstName}` : "Welcome back"}
        </h1>
        <p className="m-0 max-w-[520px] leading-normal text-muted">Your group gifts, all in one place.</p>
      </header>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <StatCard label="ACTIVE GIFTS" value={active ?? 0} text="Collecting right now" href="/account/gifts" />
        <StatCard label="FUNDED GIFTS" value={funded ?? 0} text="Fully funded by the group" href="/account/gifts" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Link href="/gifts" className="group flex flex-col gap-3 bg-forest p-6 text-ivory no-underline md:p-8">
          <div className="text-xs font-semibold tracking-[0.24em] text-gold-light">START SOMETHING NEW</div>
          <div className="font-serif text-[28px] leading-tight">Start a new group gift</div>
          <p className="m-0 text-sm text-ivory/80">Choose an experience, share one link, and let friends chip in.</p>
          <span className="mt-auto pt-2 text-sm underline-offset-4 group-hover:underline">Choose a gift →</span>
        </Link>
        <Link href="/quiz" className="group flex flex-col gap-3 border border-line bg-white p-6 text-ink no-underline hover:border-ink md:p-8">
          <div className="text-xs font-semibold tracking-[0.24em] text-gold">NOT SURE WHAT TO GIVE?</div>
          <div className="font-serif text-[28px] leading-tight">Ask the Concierge</div>
          <p className="m-0 text-sm text-muted">Answer a few questions and get ideas made for them.</p>
          <span className="mt-auto pt-2 text-sm text-forest underline-offset-4 group-hover:underline">Open the Concierge →</span>
        </Link>
      </div>
    </div>
  );
}

function StatCard({ label, value, text, href }: { label: string; value: number; text: string; href: string }) {
  return (
    <Link href={href} className="flex flex-col gap-2 border border-line bg-white p-6 text-ink no-underline hover:border-ink">
      <div className="text-xs font-semibold tracking-[0.2em] text-gold">{label}</div>
      <div className="font-serif text-[48px] leading-none">{value}</div>
      <div className="text-sm text-muted">{text}</div>
    </Link>
  );
}
