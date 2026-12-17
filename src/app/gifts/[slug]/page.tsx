import Link from "next/link";
import { Suspense } from "react";
import Loading from "@/components/Loading";
import { notFound } from "next/navigation";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import PhotoGallery from "@/components/catalog/PhotoGallery";
import TierBadge from "@/components/TierBadge";
import WishlistHeartSlot from "@/components/social/WishlistHeartSlot";
import { createClient } from "@/lib/supabase/server";
import { COUNTRY_LABEL, ITEM_SELECT, canChoosePeople, formatUSD, peopleLabel, perPerson, type CatalogItem } from "@/lib/catalog";

// Detail page of one gift: big photo, what's included, how the price works, and a summary card
// (sticky on desktop) with the one primary action: start a group gift.

async function getItem(slug: string) {
  const supabase = await createClient();
  const { data } = await supabase.from("catalog_items").select(ITEM_SELECT).eq("slug", slug).eq("active", true).maybeSingle();
  return data as unknown as CatalogItem | null;
}

export async function generateMetadata(props: PageProps<"/gifts/[slug]">) {
  const item = await getItem((await props.params).slug);
  return item
    ? { title: `${item.title} — Salut`, description: item.description?.slice(0, 155) || "A group gift on Salut: friends chip in, Salut books it." }
    : { title: "Salut" };
}

export default function GiftDetail(props: PageProps<"/gifts/[slug]">) {
  return (
    <div className="min-h-screen bg-ivory text-ink max-lg:has-[[data-pay-bar]]:pb-[84px]">
      <SiteHeader />
      <main className="section-wrap pt-4 pb-20 md:pt-8 md:pb-28">
        <Suspense fallback={<Loading variant="detail" label="Loading the gift" />}>
          <Detail params={props.params} />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}

function ShieldIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true" className="shrink-0">
      <path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z" />
      <path d="M8.5 12l2.5 2.5 4.5-5" />
    </svg>
  );
}

function SealIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true" className="shrink-0">
      <circle cx="12" cy="10" r="6" />
      <path d="M9.5 10l1.8 1.8L14.8 8.3M8.5 15.2L7 21l5-2.5 5 2.5-1.5-5.8" />
    </svg>
  );
}

function LinkIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true" className="shrink-0">
      <path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1" />
      <path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1" />
    </svg>
  );
}

function DetailSection({ eyebrow, title, children }: { eyebrow: string; title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-5 border-t border-line pt-8 md:pt-10">
      <div className="flex flex-col gap-3">
        <div className="label-caps text-gold">{eyebrow}</div>
        <h2 className="m-0 font-serif text-[30px] leading-[1.1] font-medium md:text-[36px]">{title}</h2>
      </div>
      {children}
    </section>
  );
}

async function Detail({ params }: { params: PageProps<"/gifts/[slug]">["params"] }) {
  const item = await getItem((await params).slug);
  if (!item) notFound();

  const flexible = canChoosePeople(item);
  const isExperience = item.kind === "experience";
  const forWhom = !isExperience
    ? "Delivered gift-wrapped"
    : flexible
      ? `Priced for ${peopleLabel(item.guests)}`
      : `For ${peopleLabel(item.guests)}`;
  const each = perPerson(item.price_cents);
  const verified = Boolean(item.venues?.verified);

  return (
    <article className="flex flex-col gap-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="label-caps flex flex-wrap items-center gap-x-3 gap-y-1 text-muted">
        <Link href="/gifts" className="inline-flex min-h-11 items-center text-muted no-underline hover:text-ink">
          <span aria-hidden="true" className="mr-2">←</span>The collection
        </Link>
        <span aria-hidden="true" className="text-line">/</span>
        <Link
          href={`/gifts?kind=${item.kind}`}
          className="inline-flex min-h-11 items-center text-muted no-underline hover:text-ink"
        >
          {isExperience ? "Experiences" : "Gifts to keep"}
        </Link>
      </nav>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-x-16 lg:gap-y-14">
        {/* Photo: full-bleed on phones */}
        <div className="-mx-5 md:mx-0 lg:col-start-1 lg:row-start-1">
          {/* Same name as the card's photo: the photo grows from the card into this spot when the gift is opened */}
          <PhotoGallery photos={[item.photo_url, ...(item.gallery ?? [])]} title={item.title} transitionName={`photo-${item.slug}`} />
        </div>

        {/* Summary: tier, title, price, the one primary action, trust. Sticky beside the photo on desktop. */}
        <aside className="flex flex-col gap-7 lg:sticky lg:top-28 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <div className="text-[11px] font-semibold text-gold">
                <TierBadge tier={item.tier} />
              </div>
              <div className="label-caps text-muted">
                {item.city}, {COUNTRY_LABEL[item.country]}
              </div>
            </div>
            <div className="flex items-start justify-between gap-4">
              <h1 className="m-0 font-serif text-[40px] leading-[1.03] font-medium md:text-[54px]">{item.title}</h1>
              <Suspense fallback={<span className="mt-2 h-11 w-11 shrink-0 rounded-full border border-line" aria-hidden="true" />}>
                <span className="mt-2 shrink-0"><WishlistHeartSlot itemId={item.id} title={item.title} /></span>
              </Suspense>
            </div>
            <p className="m-0 text-[16px] leading-[1.65] text-muted md:text-[17px]">{item.description}</p>
          </div>

          <div className="flex flex-col gap-6 border border-line bg-white p-6 md:p-7">
            <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
              <div className="flex flex-col gap-1.5">
                <span className="label-caps text-muted">All-inclusive</span>
                <span className="font-serif text-[40px] leading-none">{formatUSD(item.price_cents)}</span>
                <span className="text-[13px] text-muted">{forWhom}</span>
              </div>
              <div className="flex flex-col gap-1.5 sm:items-end sm:text-right">
                <span className="label-caps text-muted">With 10 friends</span>
                <span className="font-serif text-[30px] leading-none text-forest">
                  {each} <span className="font-sans text-[13px] text-muted">each</span>
                </span>
              </div>
            </div>
            <Link href={`/start?item=${item.slug}`} className="btn-primary w-full">
              Start a group gift
            </Link>
            {/* Phone: price + the main action always in reach (like Airbnb's Reserve bar) */}
            <div data-pay-bar className="fixed inset-x-0 bottom-[calc(64px+env(safe-area-inset-bottom))] z-30 flex items-center justify-between gap-4 border-t border-line bg-ivory/95 px-5 py-3 backdrop-blur-md lg:hidden">
              <div className="flex flex-col leading-tight">
                <span className="font-serif text-[22px] text-forest">{each} <span className="font-sans text-[12px] text-muted">each</span></span>
                <span className="text-[12px] text-muted">with 10 friends · {formatUSD(item.price_cents)} total</span>
              </div>
              <Link href={`/start?item=${item.slug}`} className="btn-primary shrink-0 px-6">
                Start a group gift
              </Link>
            </div>
            <p className="m-0 -mt-2 text-center text-[13px] text-muted">Takes a minute. Only you need an account.</p>
          </div>

          <ul className="m-0 flex list-none flex-col p-0 text-[14px] leading-snug">
            <li className="flex items-start gap-3 border-b border-line py-4 first:pt-0">
              <span className="mt-px text-forest"><ShieldIcon /></span>
              <span>
                <Link href="/how-it-works#guarantee" className="font-medium text-ink underline decoration-line underline-offset-4 hover:decoration-ink">
                  Salut Guarantee
                </Link>
                <span className="block text-muted">If the gift doesn&apos;t happen, every friend gets their money back.</span>
              </span>
            </li>
            <li className="flex items-start gap-3 border-b border-line py-4">
              <span className="mt-px text-forest"><SealIcon /></span>
              <span>
                <span className="font-medium">{verified ? "Verified venue" : isExperience ? "Booked by Salut" : "From a trusted house"}</span>
                <span className="block text-muted">
                  {item.venues
                    ? `${item.venues.name}${verified ? ", checked and approved by Salut." : ", a Salut partner."}`
                    : "Selected, booked and followed up by our team."}
                </span>
              </span>
            </li>
            <li className="flex items-start gap-3 py-4">
              <span className="mt-px text-forest"><LinkIcon /></span>
              <span>
                <span className="font-medium">Friends pay without an account</span>
                <span className="block text-muted">They open one link and chip in with one tap.</span>
              </span>
            </li>
          </ul>
        </aside>

        {/* The details, under the photo on desktop */}
        <div className="flex flex-col gap-12 lg:col-start-1 lg:row-start-2">
          {item.includes.length > 0 && (
            <DetailSection eyebrow="The details" title="What's included">
              <ul className="m-0 grid list-none grid-cols-1 gap-x-10 p-0 md:grid-cols-2">
                {item.includes.map((line) => (
                  <li key={line} className="flex gap-4 border-b border-line py-4 text-[15px] leading-relaxed">
                    <span className="text-gold" aria-hidden="true">—</span>
                    {line}
                  </li>
                ))}
              </ul>
            </DetailSection>
          )}

          <DetailSection eyebrow="The price" title="How the price works">
            {/* Total ÷ friends = each */}
            <div className="grid grid-cols-3 border-y border-line text-center">
              <div className="flex flex-col gap-1.5 px-2 py-5">
                <span className="label-caps text-[10px] text-muted">Total</span>
                <span className="font-serif text-[20px] leading-none sm:text-[24px] md:text-[30px]">{formatUSD(item.price_cents)}</span>
              </div>
              <div className="flex flex-col gap-1.5 border-x border-line px-2 py-5">
                <span className="label-caps text-[10px] text-muted">Friends</span>
                <span className="font-serif text-[20px] leading-none sm:text-[24px] md:text-[30px]">10</span>
              </div>
              <div className="flex flex-col gap-1.5 px-2 py-5">
                <span className="label-caps text-[10px] text-muted">Each</span>
                <span className="font-serif text-[20px] leading-none sm:text-[24px] text-forest md:text-[30px]">{each}</span>
              </div>
            </div>
            <ul className="m-0 flex list-none flex-col gap-3 p-0 text-[15px] leading-relaxed text-muted">
              <li className="flex gap-4">
                <span className="text-gold" aria-hidden="true">—</span>
                <span>
                  <b className="font-medium text-ink">All-inclusive.</b> One clear price, so the group knows exactly what it is giving.
                </span>
              </li>
              {isExperience && flexible && (
                <li className="flex gap-4">
                  <span className="text-gold" aria-hidden="true">—</span>
                  <span>
                    <b className="font-medium text-ink">Choose how many enjoy it.</b> The price is for {peopleLabel(item.guests)}. You can
                    pick from {item.min_guests} to {item.max_guests} people; each person more or less changes the total by{" "}
                    {formatUSD(item.price_per_person_cents!)}.
                  </span>
                </li>
              )}
              {isExperience && !flexible && (
                <li className="flex gap-4">
                  <span className="text-gold" aria-hidden="true">—</span>
                  <span>
                    <b className="font-medium text-ink">{item.guests === 1 ? "For one person." : `For ${peopleLabel(item.guests)}.`}</b> The
                    price covers {item.guests === 1 ? "the guest" : "everyone"}.
                  </span>
                </li>
              )}
              {!isExperience && (
                <li className="flex gap-4">
                  <span className="text-gold" aria-hidden="true">—</span>
                  <span>
                    <b className="font-medium text-ink">Delivered gift-wrapped,</b> with every friend&apos;s name on the card.
                  </span>
                </li>
              )}
              <li className="flex gap-4">
                <span className="text-gold" aria-hidden="true">—</span>
                <span>
                  <b className="font-medium text-ink">Split it your way.</b> The amount each is a guide for 10 friends; with more friends it
                  goes down, and anyone can give more or less.
                </span>
              </li>
            </ul>
          </DetailSection>

          <Suspense fallback={null}>
            <Reviews itemId={item.id} />
          </Suspense>
        </div>
      </div>
    </article>
  );
}

// Verified reviews: written only by people who received and lived this gift (see leaveReview). Hidden when there are none.
async function Reviews({ itemId }: { itemId: string }) {
  const supabase = await createClient();
  const { data } = await supabase.from("reviews").select("id, rating, body, author_first, created_at").eq("item_id", itemId).order("created_at", { ascending: false }).limit(6);
  const reviews = data ?? [];
  if (reviews.length === 0) return null;
  const avg = reviews.reduce((n, r) => n + r.rating, 0) / reviews.length;
  return (
    <DetailSection eyebrow="Verified reviews" title={`★ ${avg.toFixed(1)} · ${reviews.length} ${reviews.length === 1 ? "review" : "reviews"}`}>
      <p className="m-0 text-[14px] text-muted">Only people who received this gift and lived it can review it.</p>
      <ul className="m-0 grid list-none grid-cols-1 gap-4 p-0 md:grid-cols-2">
        {reviews.map((r) => (
          <li key={r.id} className="flex flex-col gap-2 rounded-2xl border border-line bg-white p-5">
            <span className="text-gold" aria-label={`${r.rating} out of 5 stars`}>{"★".repeat(r.rating)}<span className="text-line">{"★".repeat(5 - r.rating)}</span></span>
            {r.body && <p className="m-0 text-[15px] leading-relaxed">“{r.body}”</p>}
            <span className="text-[13px] text-muted">
              {r.author_first} · {new Date(r.created_at).toLocaleDateString("en-US", { month: "long", year: "numeric" })}
            </span>
          </li>
        ))}
      </ul>
    </DetailSection>
  );
}
