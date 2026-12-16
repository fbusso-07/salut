import Link from "next/link";
import { Suspense } from "react";
import Loading from "@/components/Loading";
import { notFound, redirect } from "next/navigation";
import { claimState } from "@/lib/claim";
import PhotoBox from "@/components/PhotoBox";
import TierBadge from "@/components/TierBadge";
import ChangeOption from "./ChangeOption";
import PeopleStepper from "./PeopleStepper";
import { getSameVenueOptions, getSurprise, giftPeople } from "@/lib/surprise";
import { canChoosePeople, clampGuests, formatUSD, peopleLabel, priceForGuests } from "@/lib/catalog";

// Screen 10: "Change my gift". Other formats at the SAME venue (keeps venues protected).

export const metadata = { title: "Change my gift — Salut", robots: { index: false } };

export default function ChangePage(props: PageProps<"/surprise/[token]/change">) {
  return (
    <div className="min-h-screen bg-ivory text-ink">
      <main className="mx-auto flex w-full max-w-[820px] flex-col gap-6 px-6 py-12">
        <Suspense fallback={<Loading label="Loading…" />}>
          <Change params={props.params} />
        </Suspense>
      </main>
    </div>
  );
}

async function Change({ params }: { params: PageProps<"/surprise/[token]/change">["params"] }) {
  const { token } = await params;
  const s = await getSurprise(token);
  if (!s) notFound();
  if ((await claimState(token, s.voucher.claim_hash)) !== "mine") redirect(`/surprise/${token}`); // only the recipient's phone
  const item = s.item;
  const people = giftPeople(s);
  const value = priceForGuests(item, people) + s.voucher.extra_credit_cents;
  const venueName = item.venues?.name ?? "this venue";
  const others = await getSameVenueOptions(item);

  return (
    <>
      <Link href={`/surprise/${token}`} className="text-sm text-muted">← Back to my gift</Link>
      <div>
        <div className="text-xs font-semibold tracking-[0.24em] text-gold">CHANGE MY GIFT</div>
        <h1 className="mt-2 mb-1 font-serif text-[44px] leading-tight font-medium">Make it yours</h1>
        <p className="m-0 text-muted">
          You have <b className="text-ink">{item.title}</b> for {peopleLabel(people)} at {venueName}. Your gift is worth <b className="text-ink">{formatUSD(value)}</b>.
          If you choose something cheaper, the difference stays as credit here. If you choose something bigger, you only pay the difference.
        </p>
      </div>

      {canChoosePeople(item) && (
        <section className="flex flex-col gap-3">
          <h2 className="m-0 font-serif text-[30px] font-medium">Same experience, your group size</h2>
          <PeopleStepper token={token} itemId={item.id} item={item} current={people} value={value} />
        </section>
      )}

      {others.length > 0 && (
        <section className="flex flex-col gap-4">
          <div>
            <h2 className="m-0 font-serif text-[30px] font-medium">Something different at {venueName}</h2>
            <p className="m-0 text-sm text-muted">Prices shown for {peopleLabel(people)} when possible. You can change the number of people after switching.</p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {others.map((o) => {
              const n = clampGuests(o, people);
              const diff = priceForGuests(o, n) - value;
              return (
                <div key={o.id} className="flex flex-col border border-line bg-white">
                  <PhotoBox src={o.photo_url} label={o.title} className="h-[160px]" />
                  <div className="flex grow flex-col gap-2 p-5">
                    <div className="flex items-center justify-between text-xs font-semibold text-gold">
                      <TierBadge tier={o.tier} withTagline={false} />
                      <span className="font-normal text-muted">For {peopleLabel(n)}</span>
                    </div>
                    <div className="font-serif text-[24px] leading-tight">{o.title}</div>
                    <p className="m-0 grow text-sm text-muted">{o.description}</p>
                    <div className="text-sm">{diff > 0 ? `Pay ${formatUSD(diff)} more` : diff < 0 ? `${formatUSD(-diff)} stays as credit` : "Same value"}</div>
                    <ChangeOption token={token} itemId={o.id} guests={n} label={diff > 0 ? `Upgrade for ${formatUSD(diff)}` : "Switch to this"} />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {!canChoosePeople(item) && others.length === 0 && <p className="text-muted">This venue has no other options right now.</p>}
    </>
  );
}
