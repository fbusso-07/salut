import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import PhotoBox from "@/components/PhotoBox";
import TierBadge from "@/components/TierBadge";
import ChangeOption from "./ChangeOption";
import { getSameVenueOptions, getSurprise } from "@/lib/surprise";
import { formatUSD } from "@/lib/catalog";

// Screen 10: "Change my gift". Other formats at the SAME venue (keeps venues protected).

export const metadata = { title: "Change my gift — Salut", robots: { index: false } };

export default function ChangePage(props: PageProps<"/surprise/[token]/change">) {
  return (
    <div className="min-h-screen bg-ivory text-ink">
      <main className="mx-auto flex w-full max-w-[820px] flex-col gap-6 px-6 py-12">
        <Suspense fallback={<p>Loading…</p>}>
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
  const options = await getSameVenueOptions(s.item);
  const value = s.item.price_cents + s.voucher.extra_credit_cents;
  const current = s.item;
  const venueName = current.venues?.name ?? "this venue";
  // Three ways to personalize it, always at the same venue:
  const sameFamily = options.filter((o) => o.family && o.family === current.family);
  const groups = [
    { title: "For fewer people", subtitle: "Same experience, smaller group. What's left stays as credit.", items: sameFamily.filter((o) => o.guests < current.guests) },
    { title: "For more people", subtitle: "Same experience, bring more people.", items: sameFamily.filter((o) => o.guests > current.guests) },
    { title: "Same group, another version", subtitle: "Same experience and group size, a different version.", items: sameFamily.filter((o) => o.guests === current.guests) },
    { title: `Something different at ${venueName}`, subtitle: "Another experience at the same place.", items: options.filter((o) => !sameFamily.includes(o)) },
  ];

  return (
    <>
      <Link href={`/surprise/${token}`} className="text-sm text-muted">← Back to my gift</Link>
      <div>
        <div className="text-xs font-semibold tracking-[0.24em] text-gold">CHANGE MY GIFT</div>
        <h1 className="mt-2 mb-1 font-serif text-[44px] leading-tight font-medium">Make it yours</h1>
        <p className="m-0 text-muted">
          You have <b className="text-ink">{current.title}</b> ({current.guests === 1 ? "1 person" : `${current.guests} people`}) at {venueName}. Your gift is worth <b className="text-ink">{formatUSD(value)}</b>. If you choose something cheaper, the difference stays as credit here. If you choose something bigger, you only pay the difference.
        </p>
      </div>
      {options.length === 0 ? (
        <p className="text-muted">This venue has no other options right now.</p>
      ) : (
        groups.map((g) =>
          g.items.length === 0 ? null : (
            <section key={g.title} className="flex flex-col gap-4">
              <div>
                <h2 className="m-0 font-serif text-[30px] font-medium">{g.title}</h2>
                <p className="m-0 text-sm text-muted">{g.subtitle}</p>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                {g.items.map((o) => {
                  const diff = o.price_cents - value;
                  return (
                    <div key={o.id} className="flex flex-col border border-line bg-white">
                      <PhotoBox src={o.photo_url} label={o.title} className="h-[160px]" />
                      <div className="flex grow flex-col gap-2 p-5">
                        <div className="flex items-center justify-between text-xs font-semibold text-gold">
                          <TierBadge tier={o.tier} withTagline={false} />
                          <span className="font-normal text-muted">{o.guests === 1 ? "1 person" : `${o.guests} people`}</span>
                        </div>
                        <div className="font-serif text-[24px] leading-tight">{o.title}</div>
                        <p className="m-0 grow text-sm text-muted">{o.description}</p>
                        <div className="text-sm">{diff > 0 ? `Pay ${formatUSD(diff)} more` : diff < 0 ? `${formatUSD(-diff)} stays as credit` : "Same value"}</div>
                        <ChangeOption token={token} itemId={o.id} label={diff > 0 ? `Upgrade for ${formatUSD(diff)}` : "Switch to this"} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ),
        )
      )}
    </>
  );
}
