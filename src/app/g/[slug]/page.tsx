import { notePlaceholder } from "@/lib/occasionText";
import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import PhotoBox from "@/components/PhotoBox";
import TierBadge from "@/components/TierBadge";
import { amountChips, maskEmail, minContributionCents } from "@/lib/gifts";
import { formatUSD } from "@/lib/catalog";
import PayForm from "./PayForm";
import PayGate from "./PayGate";
import PaySheet from "./PaySheet";
import AnimatedProgress from "@/components/AnimatedProgress";
import Link from "next/link";
import ContactCheck from "./ContactCheck";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { formatDeadline, getGiftBySlug } from "@/lib/giftData";

// Screen 7: the page friends open from WhatsApp. No account needed.

// Link preview when the organizer shares on WhatsApp: the gift's photo, who it's for, and the call to action.
export async function generateMetadata({ params }: PageProps<"/g/[slug]">): Promise<Metadata> {
  const data = await getGiftBySlug((await params).slug);
  if (!data) return { title: "A group gift on Salut" };
  const main = data.gift.gift_options[0]?.catalog_items;
  const title = `Join ${data.gift.recipient_name.trim().split(/\s+/)[0]}'s group gift on Salut`;
  const description = `${main?.title ?? "A special gift"}. Chip in what you want in one tap, no account needed.`;
  return {
    title,
    description,
    robots: { index: false },
    openGraph: { title, description, ...(main?.photo_url ? { images: [{ url: main.photo_url }] } : {}) },
  };
}

export default function GiftPage(props: PageProps<"/g/[slug]">) {
  // Phone: room at the bottom for the sticky "Chip in" bar when it is shown (PaySheet marks it with data-pay-bar)
  return (
    <div className="min-h-screen bg-ivory text-ink max-lg:has-[[data-pay-bar]]:pb-[80px]">
      <SiteHeader />
      <main className="section-wrap pt-4 pb-20 md:pt-8 md:pb-28">
        <Suspense fallback={<GiftSkeleton />}>
          <GiftView params={props.params} searchParams={props.searchParams} />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}

// Matches the layout below: header, big photo + progress on the left, pay card on the right
function GiftSkeleton() {
  return (
    <div className="flex flex-col gap-10" role="status" aria-label="Loading the gift…">
      <div className="flex flex-col gap-4">
        <div className="h-3 w-40 animate-pulse rounded-full bg-sand" />
        <div className="h-12 w-full max-w-[640px] animate-pulse rounded bg-sand" />
        <div className="h-4 w-52 animate-pulse rounded-full bg-sand" />
      </div>
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-16">
        <div className="flex flex-col gap-8">
          <div className="aspect-[4/5] w-full animate-pulse bg-sand sm:aspect-[16/10]" />
          <div className="h-[6px] w-full animate-pulse rounded-full bg-sand" />
        </div>
        <div className="hidden h-[520px] animate-pulse bg-sand lg:block" />
      </div>
      <span className="sr-only">Loading the gift…</span>
    </div>
  );
}

function ShieldIcon({ className = "" }: { className?: string }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" className={`shrink-0 ${className}`}>
      <path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z" />
      <path d="M8.5 12l2.5 2.5 4.5-5" />
    </svg>
  );
}

function LockIcon({ className = "" }: { className?: string }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" className={`shrink-0 ${className}`}>
      <rect x="5" y="10.5" width="14" height="10" rx="1.5" />
      <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
    </svg>
  );
}

function SparkIcon({ className = "" }: { className?: string }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" className={`shrink-0 ${className}`}>
      <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M18 6l-2.5 2.5M8.5 15.5L6 18" />
    </svg>
  );
}

function CheckIcon({ className = "" }: { className?: string }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" className={`shrink-0 ${className}`}>
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

// Row of circles: one per friend who has paid (anonymous: the public page never shows names or amounts),
// then dashed circles for the places still open. The person who just paid sees their own initial first.
function WhoIsIn({ paidCount, people, you, collecting }: { paidCount: number; people: number; you: string | null; collecting: boolean }) {
  const shownPaid = Math.min(paidCount, 6);
  const extraPaid = paidCount - shownPaid;
  const open = collecting ? Math.max(0, Math.min(people - paidCount, 6 - shownPaid)) : 0;
  const tints = ["bg-forest text-ivory", "bg-gold-light text-ink", "bg-sand text-ink", "bg-forest-2 text-ivory"];
  return (
    <div className="flex flex-wrap items-center gap-4">
      <div className="flex items-center" aria-hidden="true">
        {Array.from({ length: shownPaid }, (_, i) => (
          <span
            key={`p${i}`}
            className={`-ml-2.5 flex h-10 w-10 items-center justify-center rounded-full border-2 border-ivory font-serif text-[17px] leading-none first:ml-0 ${tints[i % tints.length]}`}
          >
            {i === 0 && you ? you.charAt(0).toUpperCase() : <CheckIcon className="h-4 w-4" />}
          </span>
        ))}
        {extraPaid > 0 && (
          <span className="-ml-2.5 flex h-10 w-10 items-center justify-center rounded-full border-2 border-ivory bg-ink text-xs font-medium text-ivory">
            +{extraPaid}
          </span>
        )}
        {Array.from({ length: open }, (_, i) => (
          <span key={`o${i}`} className={`h-10 w-10 rounded-full border border-dashed border-[#B9AF9C] bg-ivory ${shownPaid + i === 0 ? "" : "-ml-2.5"}`} />
        ))}
      </div>
      <p className="m-0 text-sm text-muted">
        {paidCount === 0 ? (
          <>Be the first to chip in.</>
        ) : (
          // The progress bar above already says how many are in; this line adds what's next
          !collecting ? (
            <b className="font-medium text-ink">Thank you, all of you</b>
          ) : people > paidCount ? (
            <>
              <b className="font-medium text-ink">{people - paidCount} still to join</b> · every part counts
            </>
          ) : (
            <b className="font-medium text-ink">Everyone&apos;s in</b>
          )
        )}
      </p>
    </div>
  );
}

function TrustRow({ className = "" }: { className?: string }) {
  const items = [
    { icon: <ShieldIcon className="text-forest" />, title: "Salut Guarantee", text: "If the gift doesn't happen, everyone gets their money back." },
    { icon: <LockIcon className="text-forest" />, title: "Secure payment with Stripe", text: "Your card details never touch Salut." },
    { icon: <SparkIcon className="text-forest" />, title: "No account needed", text: "Your name and your part. That's it." },
  ];
  return (
    <ul className={`m-0 grid list-none gap-0 divide-y divide-line border-y border-line p-0 ${className}`}>
      {items.map((it) => (
        <li key={it.title} className="flex items-start gap-3 py-4">
          <span className="mt-0.5">{it.icon}</span>
          <span className="flex flex-col gap-0.5">
            <span className="text-sm font-medium text-ink">{it.title}</span>
            <span className="text-[13px] leading-relaxed text-muted">{it.text}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

async function GiftView({ params, searchParams }: { params: PageProps<"/g/[slug]">["params"]; searchParams: PageProps<"/g/[slug]">["searchParams"] }) {
  const data = await getGiftBySlug((await params).slug);
  const paidParam = (await searchParams).paid;
  if (!data) notFound();
  const { gift, raised, paidCount } = data;
  const voting = gift.gift_options.length > 1;
  const chips = amountChips(gift.goal_cents, gift.expected_people);
  const main = gift.gift_options[0]?.catalog_items;
  const minCents = minContributionCents(gift.goal_cents, gift.expected_people);

  // Back from Stripe with ?paid=<payment id>: show that person their own confirmation.
  // Only someone who has that long id (the payer) sees their name and amount.
  const { data: contact } = await createAdminClient().from("group_gifts").select("recipient_email").eq("id", gift.id).single();
  let justPaid: { name: string; amount_cents: number } | null = null;
  if (typeof paidParam === "string" && /^[0-9a-f-]{36}$/.test(paidParam)) {
    const { data: c } = await createAdminClient().from("contributions").select("contributor_name, amount_cents").eq("id", paidParam).eq("gift_id", gift.id).maybeSingle();
    if (c) justPaid = { name: c.contributor_name, amount_cents: c.amount_cents };
  }

  // Public vote count per option (who voted stays private)
  const votes = new Map<string, number>();
  if (voting) {
    const supabase = await createClient();
    const { data: rows } = await supabase.rpc("gift_votes", { p_gift_id: gift.id });
    for (const r of (rows ?? []) as { option_id: string; votes: number }[]) votes.set(r.option_id, Number(r.votes));
  }

  const together = gift.mode === "all_together";
  const collecting = gift.status === "collecting";
  // First name only, like the big apps ("Joaquín", not "Joaquín Merajver"): warmer and fits on a phone
  const first = gift.recipient_name.trim().split(/\s+/)[0] || gift.recipient_name;

  return (
    <div className="flex flex-col gap-10 md:gap-14">
      {justPaid && (
        <section role="status" className="relative overflow-hidden bg-forest px-6 py-10 text-center text-ivory md:px-12 md:py-14">
          {/* Hairline gold frame inset from the edge */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-3 border border-[color:color-mix(in_srgb,var(--color-gold-light)_45%,transparent)] md:inset-4" />
          <div className="relative mx-auto flex max-w-[560px] flex-col items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full border border-gold-light text-gold-light">
              <CheckIcon />
            </div>
            <div className="label-caps text-gold-light">You&apos;re in</div>
            <h2 className="m-0 font-serif text-[38px] leading-[1.05] font-medium md:text-[52px]">Thank you, {justPaid.name.split(" ")[0]}.</h2>
            <p className="m-0 text-[17px] leading-relaxed text-ivory/85">
              Your <b className="font-medium text-ivory">{formatUSD(justPaid.amount_cents)}</b> is confirmed. There&apos;s nothing else to do: Salut takes it from here.
            </p>
            <p className="m-0 text-sm text-ivory/70">Stripe has emailed your receipt. The progress below updates in a few seconds.</p>
            <Link
              href="/account/wishlist"
              className="mt-2 inline-flex min-h-11 items-center justify-center rounded-full border border-ivory/60 px-6 py-3 text-sm font-medium tracking-[0.02em] text-ivory no-underline transition-colors hover:bg-ivory hover:text-forest"
            >
              Make your own wishlist
            </Link>
          </div>
        </section>
      )}

      <header className="flex max-w-[820px] flex-col gap-4 md:gap-5">
        <div className="label-caps text-gold">
          {gift.occasion ?? "A gift"} <span aria-hidden="true">·</span> {together ? "We all go together" : `For ${first}`}
        </div>
        <h1 className="m-0 font-serif text-[42px] leading-[1.02] font-medium md:text-[64px] lg:text-[72px]">
          {!collecting && gift.status !== "cancelled"
            ? together ? `We're celebrating ${first} together` : `${first}'s gift is on its way`
            : together ? `Let's celebrate ${first} together` : `Let's give ${first} something unforgettable`}
        </h1>
        <p className="m-0 text-[16px] leading-relaxed text-muted md:text-[17px]">
          {collecting ? (
            <>Collecting until <b className="font-medium text-ink">{formatDeadline(gift.deadline)}</b>. Chip in what feels right, in one tap.</>
          ) : gift.status === "cancelled" ? (
            <>This group gift is no longer collecting.</>
          ) : (
            <>The group made it happen. Thank you to everyone who chipped in.</>
          )}
        </p>
      </header>

      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-16">
        {/* Left: the gift, the progress, who's in */}
        <div className="flex min-w-0 flex-col gap-10">
          {voting ? (
            <section aria-labelledby="shortlist" className="flex flex-col gap-5">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <h2 id="shortlist" className="m-0 font-serif text-[30px] leading-tight font-medium md:text-[36px]">The shortlist</h2>
                <p className="label-caps m-0 text-muted">Vote for your favorite when you pay</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {gift.gift_options.map((o) => {
                  const n = votes.get(o.id) ?? 0;
                  return (
                    <article key={o.id} className="zoom-slow group relative isolate flex aspect-[4/5] min-w-0 flex-col justify-end overflow-hidden bg-sand text-ivory">
                      <PhotoBox src={o.catalog_items.photo_url} label={o.catalog_items.title} className="absolute inset-0 -z-10 h-full" />
                      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-ink/85 via-ink/25 to-transparent" />
                      <div className="flex flex-col gap-2 p-5 md:p-6">
                        <div className="text-[11px] text-gold-light"><TierBadge tier={o.catalog_items.tier} withTagline={false} /></div>
                        <h3 className="m-0 font-serif text-[26px] leading-[1.05] font-medium md:text-[30px]">{o.catalog_items.title}</h3>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-ivory/25 pt-3 text-[13px] text-ivory/90">
                          <span>{o.catalog_items.city}</span>
                          <span aria-hidden="true" className="text-gold-light">·</span>
                          <span className="tabular-nums">{n} {n === 1 ? "vote" : "votes"}</span>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          ) : (
            main && (
              <section aria-labelledby="the-gift" className="flex flex-col">
                <div className="zoom-slow relative isolate flex aspect-[4/5] flex-col justify-end overflow-hidden bg-sand text-ivory sm:aspect-[16/10]">
                  <PhotoBox src={main.photo_url} label={main.title} className="absolute inset-0 -z-10 h-full" />
                  <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-ink/85 via-ink/20 to-transparent" />
                  <div className="flex flex-col gap-3 p-6 md:p-9">
                    <div className="text-[11px] text-gold-light"><TierBadge tier={main.tier} /></div>
                    <h2 id="the-gift" className="m-0 font-serif text-[34px] leading-[1.02] font-medium md:text-[48px]">{main.title}</h2>
                    {main.city && <div className="label-caps text-ivory/85">{main.city}</div>}
                  </div>
                </div>
                {main.description && <p className="m-0 border-b border-line py-6 text-[16px] leading-relaxed text-muted md:text-[17px]">{main.description}</p>}
              </section>
            )
          )}

          <section aria-label="Progress" className="flex flex-col gap-6">
            <AnimatedProgress raised={raised} goal={gift.goal_cents} paidCount={paidCount} people={gift.expected_people} celebrate={!!justPaid} />
            <WhoIsIn paidCount={paidCount} people={gift.expected_people} you={justPaid?.name ?? null} collecting={collecting} />
          </section>
        </div>

        {/* Right: pay card (desktop, sticky) / sticky bar + bottom sheet (phone) */}
        <aside className="flex min-w-0 flex-col gap-6 lg:sticky lg:top-24">
          {collecting ? (
            <>
              <section aria-labelledby="chip-in" className="flex flex-col gap-6 lg:border lg:border-line lg:bg-white lg:p-8">
                <div className="hidden flex-col gap-2 lg:flex">
                  <div className="label-caps text-gold">Chip in</div>
                  <h2 id="chip-in" className="m-0 font-serif text-[32px] leading-tight font-medium">Your part of the gift</h2>
                  <p className="m-0 text-sm text-muted">About {formatUSD(chips[0])} each. Your amount stays private.</p>
                </div>
                <PayGate slug={gift.slug} justPaid={justPaid}>
                  <PaySheet suggested={formatUSD(chips[0])}>
                    <PayForm
                      slug={gift.slug}
                      chips={chips}
                      minCents={minCents}
                      notePlaceholder={notePlaceholder(gift.occasion, together)}
                      options={gift.gift_options.map((o) => ({
                        id: o.id,
                        title: o.catalog_items.title,
                        photo: o.catalog_items.photo_url,
                        city: o.catalog_items.city,
                        votes: votes.get(o.id) ?? 0,
                      }))}
                    />
                  </PaySheet>
                </PayGate>
                {contact?.recipient_email && <ContactCheck slug={gift.slug} masked={maskEmail(contact.recipient_email)} name={gift.recipient_name} />}
              </section>
              <TrustRow />
              <p className="m-0 text-xs leading-relaxed text-muted">
                Test mode: pay with card 4242 4242 4242 4242, any future date and any CVC. Only the organizer sees who gave what.
              </p>
            </>
          ) : (
            <section className="relative overflow-hidden bg-forest px-7 py-10 text-center text-ivory md:px-10 md:py-12">
              <div aria-hidden="true" className="pointer-events-none absolute inset-3 border border-[color:color-mix(in_srgb,var(--color-gold-light)_45%,transparent)]" />
              <div className="relative flex flex-col items-center gap-4">
                {gift.status === "cancelled" ? (
                  <>
                    <div className="label-caps text-gold-light">Closed</div>
                    <h2 className="m-0 font-serif text-[34px] leading-[1.05] font-medium">This group gift is closed</h2>
                    <p className="m-0 text-[15px] leading-relaxed text-ivory/80">It&apos;s no longer collecting. If you have a question, the organizer can help.</p>
                  </>
                ) : (
                  <>
                    <div className="flex h-12 w-12 items-center justify-center rounded-full border border-gold-light text-gold-light"><CheckIcon /></div>
                    <div className="label-caps text-gold-light">Fully funded</div>
                    <h2 className="m-0 font-serif text-[34px] leading-[1.05] font-medium md:text-[40px]">
                      {together ? "It's happening" : `${first}'s gift is complete`}
                    </h2>
                    <p className="m-0 text-[15px] leading-relaxed text-ivory/80">Thank you to everyone who chipped in. Salut is booking it now.</p>
                    <Link
                      href="/account/wishlist"
                      className="mt-2 inline-flex min-h-11 items-center justify-center rounded-full bg-ivory px-6 py-3 text-sm font-medium tracking-[0.02em] text-forest no-underline transition-colors hover:bg-white"
                    >
                      Make your own wishlist
                    </Link>
                  </>
                )}
              </div>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}
