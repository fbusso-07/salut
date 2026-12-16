import Link from "next/link";
import { Suspense } from "react";
import Loading from "@/components/Loading";
import AnimatedProgress from "@/components/AnimatedProgress";
import { formatUSD } from "@/lib/catalog";
import { formatDeadline } from "@/lib/giftData";
import { getAccount } from "../data";

export const metadata = { title: "My gifts — Salut" };

export default function MyGiftsPage() {
  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-3">
        <div className="text-xs font-semibold tracking-[0.24em] text-gold">MY ACCOUNT</div>
        <h1 className="m-0 font-serif text-[40px] leading-[1.05] font-medium md:text-[52px]">My gifts</h1>
      </header>
      <Suspense fallback={<Loading label="Loading your gifts…" />}>
        <List />
      </Suspense>
    </div>
  );
}

type VoucherInfo = { status: string; surprise_sent_at: string | null; claimed_at: string | null };
type GiftRow = {
  id: string;
  slug: string;
  recipient_name: string;
  occasion: string | null;
  deadline: string;
  goal_cents: number;
  expected_people: number;
  status: "collecting" | "funded" | "redeemed" | "cancelled";
  gift_options: { position: number; catalog_items: { title: string } | null }[];
  vouchers: VoucherInfo | VoucherInfo[] | null;
};

// The most advanced step the gift has reached
function giftStatus(g: GiftRow, v: VoucherInfo | null): { label: string; cls: string } {
  if (g.status === "cancelled") return { label: "Cancelled", cls: "border-line bg-sand text-muted" };
  if (g.status === "redeemed" || v?.status === "redeemed") return { label: "Used", cls: "border-line bg-sand text-ink" };
  if (v?.claimed_at) return { label: "Claimed", cls: "border-forest bg-forest text-ivory" };
  if (v?.surprise_sent_at) return { label: "Surprise sent", cls: "border-forest bg-forest/10 text-forest" };
  if (g.status === "funded" || v) return { label: "Funded", cls: "border-gold bg-gold-light/25 text-gold" };
  return { label: "Collecting", cls: "border-line bg-white text-muted" };
}

async function List() {
  const { supabase, user } = await getAccount();
  if (!user) return null; // the layout shows the sign-in prompt

  const { data } = await supabase
    .from("group_gifts")
    .select("id, slug, recipient_name, occasion, deadline, goal_cents, expected_people, status, gift_options(position, catalog_items(title)), vouchers(status, surprise_sent_at, claimed_at)")
    .eq("organizer_id", user.id)
    .order("created_at", { ascending: false });
  const gifts = (data ?? []) as unknown as GiftRow[];

  if (!gifts.length) {
    return (
      <div className="flex flex-col items-start gap-5 border border-line bg-white p-8">
        <p className="m-0 font-serif text-[26px] leading-tight">You haven&apos;t started a group gift yet.</p>
        <p className="m-0 text-muted">Pick an experience, share one link, and friends chip in.</p>
        <Link href="/gifts" className="rounded-full bg-forest px-6 py-3 text-sm text-ivory no-underline hover:bg-ink">Choose a gift</Link>
      </div>
    );
  }

  // Public progress (total raised + how many paid) for each gift
  const progress = await Promise.all(
    gifts.map(async (g) => {
      const { data: prog } = await supabase.rpc("gift_progress", { p_gift_id: g.id });
      const row = (prog as { raised_cents: number; paid_count: number }[] | null)?.[0];
      return { raised: Number(row?.raised_cents ?? 0), paidCount: Number(row?.paid_count ?? 0) };
    }),
  );

  return (
    <ul className="m-0 flex list-none flex-col gap-4 p-0">
      {gifts.map((g, i) => {
        const v = Array.isArray(g.vouchers) ? (g.vouchers[0] ?? null) : g.vouchers;
        const status = giftStatus(g, v);
        const options = [...g.gift_options].sort((a, b) => a.position - b.position);
        const title = options.length > 1 ? `${options.length} options to vote on` : (options[0]?.catalog_items?.title ?? "Group gift");
        return (
          <li key={g.id}>
            <Link href={`/g/${g.slug}/manage`} className="flex flex-col gap-5 border border-line bg-white p-5 text-ink no-underline hover:border-ink md:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 flex-col gap-1">
                  <div className="text-xs font-semibold tracking-[0.2em] text-gold">FOR {g.recipient_name.toUpperCase()}{g.occasion ? ` · ${g.occasion.toUpperCase()}` : ""}</div>
                  <div className="font-serif text-[24px] leading-tight md:text-[26px]">{title}</div>
                  <div className="text-sm text-muted">
                    {g.status === "collecting" ? `Collecting until ${formatDeadline(g.deadline)}` : `Deadline ${formatDeadline(g.deadline)}`} · {formatUSD(g.goal_cents)}
                  </div>
                </div>
                <span className={`shrink-0 rounded-full border px-3 py-1 text-xs font-medium tracking-[0.06em] ${status.cls}`}>{status.label}</span>
              </div>
              <AnimatedProgress raised={progress[i].raised} goal={g.goal_cents} paidCount={progress[i].paidCount} people={g.expected_people} />
              <span className="text-sm text-forest">Open gift panel →</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
