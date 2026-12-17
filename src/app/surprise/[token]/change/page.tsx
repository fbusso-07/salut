import Link from "next/link";
import { Suspense } from "react";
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
      <main className="section-wrap max-w-[1080px] pt-8 pb-20 md:pb-28">
        <Suspense fallback={<ChangeSkeleton />}>
          <Change params={props.params} />
        </Suspense>
      </main>
    </div>
  );
}

// Same shape as the page: top bar, title block, stepper card, two option cards
function ChangeSkeleton() {
  return (
    <div className="flex flex-col gap-10" role="status" aria-label="Loading your options…">
      <div className="h-5 w-32 animate-pulse rounded bg-sand" />
      <div className="flex flex-col gap-4 pt-6">
        <div className="h-3 w-28 animate-pulse rounded bg-sand" />
        <div className="h-12 w-2/3 max-w-[460px] animate-pulse rounded bg-sand" />
        <div className="h-4 w-full max-w-[620px] animate-pulse rounded bg-sand" />
      </div>
      <div className="h-[220px] animate-pulse bg-sand" />
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="h-[380px] animate-pulse bg-sand" />
        <div className="h-[380px] animate-pulse bg-sand" />
      </div>
      <span className="sr-only">Loading your options…</span>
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
    <div className="flex flex-col gap-14 md:gap-20">
      <div className="flex items-center justify-between">
        <Link href={`/surprise/${token}`} className="inline-flex min-h-[44px] items-center gap-2 text-[14px] text-muted no-underline hover:text-ink">
          <span aria-hidden="true">←</span> Back to my gift
        </Link>
        <span className="font-serif text-[18px] tracking-[0.32em]">SALUT</span>
      </div>

      {/* Title + what you have today */}
      <header className="grid grid-cols-1 gap-10 lg:grid-cols-[1.2fr_1fr] lg:items-end lg:gap-16">
        <div className="flex flex-col gap-5">
          <div className="label-caps text-gold">Change my gift</div>
          <h1 className="m-0 font-serif text-[44px] leading-[1.02] font-medium md:text-[68px]">Make it yours</h1>
          <p className="m-0 max-w-[560px] text-[16px] leading-relaxed text-muted">
            {item.kind === "experience"
              ? `Same place, your way. Choose how many people go, or something different at ${venueName}. If you already booked, your date and booking number stay the same.`
              : `Prefer another piece? Pick anything from ${venueName}. Something smaller leaves you credit; something bigger, you only pay the difference.`}
          </p>
        </div>
        <div className="flex items-center gap-4 border border-line bg-white p-4">
          <div className="relative h-20 w-20 shrink-0 bg-sand">
            <PhotoBox src={item.photo_url} label={item.title} className="absolute inset-0 h-full" loading="lazy" sizes="(min-width: 1024px) 33vw, 100vw" />
          </div>
          <div className="flex min-w-0 flex-col gap-1">
            <span className="label-caps text-muted">Your gift today</span>
            <span className="font-serif text-[22px] leading-tight">{item.title}</span>
            <span className="text-[14px] text-muted">
              {item.kind === "experience" ? `For ${peopleLabel(people)} · ` : ""}worth <span className="font-medium text-ink">{formatUSD(value)}</span>
            </span>
          </div>
        </div>
      </header>

      {/* How the difference works, in plain words */}
      <ul className="m-0 grid list-none grid-cols-1 gap-0 border-y border-line p-0 md:grid-cols-2">
        <li className="flex flex-col gap-1.5 py-6 md:border-r md:border-line md:pr-10">
          <span className="font-serif text-[24px] leading-tight">Something smaller?</span>
          <span className="text-[15px] leading-relaxed text-muted">The difference stays with you as credit at {venueName}.</span>
        </li>
        <li className="flex flex-col gap-1.5 border-t border-line py-6 md:border-t-0 md:pl-10">
          <span className="font-serif text-[24px] leading-tight">Something bigger?</span>
          <span className="text-[15px] leading-relaxed text-muted">You only pay the difference, securely by card. Your friends&apos; gift is already counted.</span>
        </li>
      </ul>

      {canChoosePeople(item) && (
        <section className="reveal flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <div className="label-caps text-gold">Your group</div>
            <h2 className="m-0 font-serif text-[34px] leading-[1.05] font-medium md:text-[44px]">Same experience, your group size</h2>
          </div>
          <PeopleStepper token={token} itemId={item.id} item={item} current={people} value={value} />
        </section>
      )}

      {others.length > 0 && (
        <section className="reveal flex flex-col gap-8">
          <div className="flex flex-col gap-3">
            <div className="label-caps text-gold">Also at {venueName}</div>
            <h2 className="m-0 font-serif text-[34px] leading-[1.05] font-medium md:text-[44px]">Something different at {venueName}</h2>
            <p className="m-0 max-w-[560px] text-[15px] leading-relaxed text-muted">
              {item.kind === "experience" ? `Prices shown for ${peopleLabel(people)} when possible. You can change the number of people after switching.` : "Each price is the full piece, delivered to you."}
            </p>
          </div>
          <div className="grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((o) => {
              const n = clampGuests(o, people);
              const diff = priceForGuests(o, n) - value;
              return (
                <article key={o.id} className="group flex min-w-0 flex-col border border-line bg-white">
                  <div className="zoom-slow relative aspect-[4/3] bg-sand">
                    <PhotoBox src={o.photo_url} label={o.title} className="absolute inset-0 h-full" loading="lazy" sizes="(min-width: 1024px) 33vw, 100vw" />
                  </div>
                  <div className="flex grow flex-col gap-3 p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-medium text-gold">
                      <TierBadge tier={o.tier} withTagline={false} />
                      <span className="label-caps text-muted">For {peopleLabel(n)}</span>
                    </div>
                    <h3 className="m-0 font-serif text-[26px] leading-[1.1] font-medium">{o.title}</h3>
                    <p className="m-0 grow text-[15px] leading-relaxed text-muted">{o.description}</p>
                    <div
                      className={`flex items-center justify-between gap-3 border-t border-line pt-4 text-[14px] ${diff > 0 ? "text-gold" : "text-forest"}`}
                    >
                      <span className="label-caps text-muted">{diff > 0 ? "You pay" : diff < 0 ? "Credit for you" : "Price"}</span>
                      <span className="font-medium">
                        {diff > 0 ? `${formatUSD(diff)} more` : diff < 0 ? `${formatUSD(-diff)} stays as credit` : "Same value"}
                      </span>
                    </div>
                    <ChangeOption token={token} itemId={o.id} guests={n} label={diff > 0 ? `Upgrade for ${formatUSD(diff)}` : "Switch to this"} />
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {!canChoosePeople(item) && others.length === 0 && (
        <div className="flex flex-col items-center gap-5 border border-line bg-white px-6 py-14 text-center">
          <div className="label-caps text-gold">Nothing to change, for now</div>
          <p className="m-0 max-w-[440px] font-serif text-[28px] leading-[1.15]">{venueName} has no other options right now.</p>
          <p className="m-0 max-w-[440px] text-[15px] text-muted">Your gift is perfect as it is. You can come back any time before your date.</p>
          <Link href={`/surprise/${token}`} className="btn-primary mt-2">
            Back to my gift
          </Link>
        </div>
      )}
    </div>
  );
}
