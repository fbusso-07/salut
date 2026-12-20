import Link from "next/link";
import { Suspense } from "react";
import PhotoBox from "@/components/PhotoBox";
import AnimatedProgress from "@/components/AnimatedProgress";
import { formatUSD } from "@/lib/catalog";
import { formatDeadline } from "@/lib/giftData";
import { getAccount } from "../data";

export const metadata = { title: "My gifts — Salut" };

export default function MyGiftsPage() {
  return (
    <div className="flex flex-col gap-10 md:gap-12">
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div className="flex flex-col gap-4">
          <div className="label-caps text-gold">My account</div>
          <h1 className="m-0 font-serif text-[40px] leading-[1.02] font-medium md:text-[60px]">My gifts</h1>
          <p className="m-0 max-w-[480px] text-[16px] leading-relaxed text-muted">Every group gift you organize, from the first friend in to the day it happens.</p>
        </div>
        <Link href="/gifts" className="btn-outline hidden sm:inline-flex">Start a new gift</Link>
      </header>
      <Suspense fallback={<ListSkeleton />}>
        <List />
      </Suspense>
    </div>
  );
}

function ListSkeleton() {
  return (
    <div role="status" className="flex flex-col gap-5">
      {[0, 1].map((i) => (
        <div key={i} className="grid grid-cols-1 border border-line bg-white md:grid-cols-[260px_1fr]">
          <div className="aspect-[16/9] animate-pulse bg-sand md:aspect-auto md:min-h-[220px]" />
          <div className="flex flex-col gap-4 p-6 md:p-8">
            <div className="h-3 w-32 animate-pulse rounded bg-sand" />
            <div className="h-8 w-2/3 animate-pulse rounded bg-sand" />
            <div className="h-2 w-full animate-pulse rounded bg-sand" />
          </div>
        </div>
      ))}
      <span className="sr-only">Loading your gifts…</span>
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
  gift_options: { position: number; catalog_items: { title: string; photo_url: string | null } | null }[];
  vouchers: VoucherInfo | VoucherInfo[] | null;
};

// The most advanced step the gift has reached
function giftStatus(g: GiftRow, v: VoucherInfo | null): { label: string; cls: string } {
  if (g.status === "cancelled") return { label: "Cancelled", cls: "bg-sand text-muted" };
  if (g.status === "redeemed" || v?.status === "redeemed") return { label: "Used", cls: "bg-ivory text-ink" };
  if (v?.claimed_at) return { label: "Claimed", cls: "bg-forest text-ivory" };
  if (v?.surprise_sent_at) return { label: "Surprise sent", cls: "bg-ivory text-forest" };
  if (g.status === "funded" || v) return { label: "Funded", cls: "bg-gold-light text-ink" };
  return { label: "Collecting", cls: "bg-white text-ink" };
}

async function List() {
  const { supabase, user } = await getAccount();
  if (!user) return null; // the layout shows the sign-in prompt

  const { data } = await supabase
    .from("group_gifts")
    .select("id, slug, recipient_name, occasion, deadline, goal_cents, expected_people, status, gift_options(position, catalog_items(title, photo_url)), vouchers(status, surprise_sent_at, claimed_at)")
    .eq("organizer_id", user.id)
    .neq("slug", "robot-test") // the purchase robot's test gift stays out of My gifts
    .order("created_at", { ascending: false });
  const gifts = (data ?? []) as unknown as GiftRow[];

  if (!gifts.length) {
    return (
      <div className="flex flex-col items-center gap-4 border border-line bg-white px-6 py-16 text-center md:py-20">
        <div className="label-caps text-gold">Nothing here yet</div>
        <p className="m-0 font-serif text-[30px] leading-tight md:text-[36px]">You haven&apos;t started a group gift yet.</p>
        <p className="m-0 max-w-[400px] text-[15px] leading-relaxed text-muted">Pick an experience, share one link, and friends chip in. Salut takes care of the rest.</p>
        <Link href="/gifts" className="btn-primary mt-2">Choose a gift</Link>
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
    <ul className="m-0 flex list-none flex-col gap-5 p-0">
      {gifts.map((g, i) => {
        const v = Array.isArray(g.vouchers) ? (g.vouchers[0] ?? null) : g.vouchers;
        const status = giftStatus(g, v);
        const options = [...g.gift_options].sort((a, b) => a.position - b.position);
        const title = options.length > 1 ? `${options.length} options to vote on` : (options[0]?.catalog_items?.title ?? "Group gift");
        const photo = options[0]?.catalog_items?.photo_url ?? null;
        return (
          <li key={g.id}>
            <Link
              href={`/g/${g.slug}/manage`}
              className="group grid grid-cols-1 border border-line bg-white text-ink no-underline transition-colors hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest md:grid-cols-[260px_1fr]"
            >
              <div className="zoom-slow relative aspect-[16/9] bg-sand md:aspect-auto md:min-h-[220px]">
                <PhotoBox src={photo} label={title} className="absolute inset-0 h-full" loading="lazy" sizes="(min-width: 1024px) 33vw, 100vw" />
                <span className={`absolute top-3 left-3 rounded-full px-3 py-1.5 text-[11px] font-semibold tracking-[0.12em] uppercase shadow-[0_1px_6px_rgba(20,20,20,0.12)] ${status.cls}`}>
                  {status.label}
                </span>
              </div>
              <div className="flex min-w-0 flex-col gap-5 p-5 md:p-8">
                <div className="flex min-w-0 flex-col gap-2">
                  <div className="label-caps break-words text-gold">
                    For {g.recipient_name}
                    {g.occasion ? ` · ${g.occasion}` : ""}
                  </div>
                  <div className="font-serif text-[26px] leading-[1.1] md:text-[30px]">{title}</div>
                  <div className="text-[14px] text-muted">
                    {g.status === "collecting" ? `Collecting until ${formatDeadline(g.deadline)}` : `Deadline ${formatDeadline(g.deadline)}`}
                    <span aria-hidden="true" className="px-1.5 text-gold">·</span>
                    Goal {formatUSD(g.goal_cents)}
                  </div>
                </div>
                <AnimatedProgress raised={progress[i].raised} goal={g.goal_cents} paidCount={progress[i].paidCount} people={g.expected_people} />
                <span className="mt-auto inline-flex h-11 w-fit items-center gap-2 rounded-full bg-forest px-5 text-[14px] font-medium text-ivory transition-colors group-hover:bg-ink">
                  Open gift panel
                  <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">→</span>
                </span>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
