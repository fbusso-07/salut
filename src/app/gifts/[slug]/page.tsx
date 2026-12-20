import Link from "next/link";
import { Suspense } from "react";
import Loading from "@/components/Loading";
import { notFound } from "next/navigation";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import PhotoGallery from "@/components/catalog/PhotoGallery";
import TierBadge from "@/components/TierBadge";
import PriceCard from "@/components/catalog/PriceCard";
import TrackView from "@/components/catalog/TrackView";
import WishlistHeartSlot from "@/components/social/WishlistHeartSlot";
import GiftRow from "@/components/catalog/GiftRow";
import GiftCard from "@/app/gifts/GiftCard";
import { createClient } from "@/lib/supabase/server";
import { CITIES, placeLabel, DETAIL_SELECT, ITEM_SELECT, canChoosePeople, formatUSD, peopleLabel, type CatalogItem, type DetailItem } from "@/lib/catalog";

// Detail page of one gift, built like a top travel/experience site: gallery, key facts at a glance, the day step by step,
// the venue, good-to-know facts, the price, real reviews, FAQ, and three rows of related gifts as you scroll.
// The summary card (sticky on desktop) keeps the one primary action: start a group gift.

async function getItem(slug: string) {
  const supabase = await createClient();
  const { data } = await supabase.from("catalog_items").select(DETAIL_SELECT).eq("slug", slug).eq("active", true).maybeSingle();
  return data as unknown as DetailItem | null;
}

export async function generateMetadata(props: PageProps<"/gifts/[slug]">) {
  const item = await getItem((await props.params).slug);
  return item
    ? { title: `${item.title} — Salut`, description: item.description?.slice(0, 155) || "A group gift on Salut: not a gift card, a real date, from all of you." }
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
  const verified = Boolean(item.venues?.verified);
  const steps = item.details?.steps ?? [];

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
                {placeLabel(item)}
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

          <PriceCard slug={item.slug} title={item.title} priceCents={item.price_cents} forWhom={forWhom} />
          <TrackView slug={item.slug} title={item.title} photo={item.photo_url} cents={item.price_cents} />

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
                <Link href="/standard" className="font-medium text-ink underline decoration-line underline-offset-4 hover:decoration-ink">
                  Meets the Salut Standard
                </Link>
                <span className="block text-muted">
                  {isExperience ? "Private, all-inclusive, reviewed before it's listed." : "Made to last, nothing generic, delivered to their door."}
                  {item.venues && verified ? ` ${item.venues.name} is verified by Salut.` : ""}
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
          <Highlights item={item} />

          {steps.length > 0 && (
            <DetailSection eyebrow="How it goes" title="Your day, step by step">
              <ol className="m-0 flex list-none flex-col p-0">
                {steps.map((st, i) => (
                  <li key={st.title} className="relative flex gap-5 pb-7 last:pb-0">
                    {i < steps.length - 1 && <span aria-hidden="true" className="absolute top-10 bottom-1 left-[19px] w-px bg-line" />}
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold font-serif text-[18px] text-gold">{i + 1}</span>
                    <span className="flex flex-col gap-1 pt-1.5">
                      <span className="text-[16px] font-medium">{st.title}</span>
                      <span className="text-[15px] leading-relaxed text-muted">{st.text}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </DetailSection>
          )}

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

          {item.venues && <VenueBlock item={item} />}

          <GoodToKnow item={item} />

          <DetailSection eyebrow="The price" title="How the price works">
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
                  <b className="font-medium text-ink">Split it your way.</b> The amount each is a guide: change the number of friends above
                  and it updates. Anyone can give more or less, and amounts stay private.
                </span>
              </li>
            </ul>
          </DetailSection>

          <Suspense fallback={null}>
            <Reviews itemId={item.id} />
          </Suspense>

          <DetailSection eyebrow="FAQ" title="Questions people ask">
            <div className="flex flex-col border-t border-line">
              {faqFor(isExperience).map(([q, a]) => (
                <details key={q} className="group border-b border-line">
                  <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 text-[16px] font-medium [&::-webkit-details-marker]:hidden">
                    {q}
                    <span aria-hidden="true" className="text-[20px] leading-none text-gold transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="m-0 pb-5 text-[15px] leading-relaxed text-muted">{a}</p>
                </details>
              ))}
            </div>
            <Link href="/how-it-works#faq" className="label-caps inline-flex min-h-11 items-center self-start text-ink underline decoration-line underline-offset-[6px] hover:text-gold">
              More answers
            </Link>
          </DetailSection>
        </div>
      </div>

      <Suspense fallback={null}>
        <Related item={item} />
      </Suspense>
    </article>
  );
}

// Four facts at a glance under the photo, like the icon row on Airbnb Experiences. Only facts we actually have.
function Highlights({ item }: { item: DetailItem }) {
  const d = item.details ?? {};
  const isExperience = item.kind === "experience";
  const facts: [string, string][] = isExperience
    ? [
        ["Duration", d.duration ?? ""],
        ["People", canChoosePeople(item) ? `${item.min_guests}–${item.max_guests} people` : peopleLabel(item.guests)],
        ["Price", "All-inclusive"],
        ["Where", d.area ?? item.city],
      ]
    : [
        ["Made", d.made ?? ""],
        ["Delivery", d.area ?? "Gift-wrapped"],
        ["Card", "Every friend's name"],
        ["Price", "All-inclusive"],
      ];
  const shown = facts.filter(([, v]) => v);
  return (
    <dl className="m-0 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-4">
      {shown.map(([k, v]) => (
        <div key={k} className="flex flex-col gap-1 bg-ivory p-4 md:p-5">
          <dt className="label-caps text-[10px] text-muted">{k}</dt>
          <dd className="m-0 text-[15px] leading-snug font-medium">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

// The place itself: who runs it, where it is, and a free Google Maps link (no paid map API, no tracking iframe).
function VenueBlock({ item }: { item: DetailItem }) {
  const v = item.venues!;
  const isExperience = item.kind === "experience";
  const city = v.city ?? item.city;
  const place = v.address ? (v.address.includes(city) ? v.address : `${v.address}, ${city}`) : city;
  const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${v.name}, ${place}`)}`;
  return (
    <DetailSection eyebrow={isExperience ? "Where it happens" : "Who it's from"} title={v.name}>
      <div className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 md:p-6">
        <div className="flex flex-wrap items-center gap-2">
          {v.verified && (
            <span className="label-caps inline-flex items-center gap-1.5 rounded-full bg-forest/10 px-3 py-1.5 text-[10px] text-forest">
              <SealIcon /> Verified by Salut
            </span>
          )}
          {isExperience && <span className="label-caps rounded-full bg-sand px-3 py-1.5 text-[10px] text-ink">{item.details?.area ?? item.city}</span>}
        </div>
        {v.description && <p className="m-0 text-[15px] leading-relaxed text-muted">{v.description}</p>}
        {isExperience && place && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
            <span className="text-[14px]">{place}</span>
            <a href={maps} target="_blank" rel="noopener noreferrer" className="label-caps inline-flex min-h-11 items-center text-ink underline decoration-line underline-offset-[6px] hover:text-gold">
              Open in Maps <span aria-hidden="true" className="ml-1">↗</span>
            </a>
          </div>
        )}
        {isExperience && (
          <p className="m-0 text-[13px] text-muted">The exact address and booking code are on the ticket the recipient gets.</p>
        )}
      </div>
    </DetailSection>
  );
}

// Practical facts people check before giving. The change rules are Salut's real ones (see the surprise page), nothing invented.
function GoodToKnow({ item }: { item: DetailItem }) {
  const d = item.details ?? {};
  const isExperience = item.kind === "experience";
  const rows: [string, string | undefined][] = isExperience
    ? [
        // Duration is already in the highlights row at the top
        ["Best for", d.best_for],
        ["What to wear", d.dress],
        ["Date", "The recipient picks it on their surprise page, then gets a ticket with a booking code."],
        ["Changes", "They can change the number of people or choose something else at the same venue. Date changes go through the venue, ideally 48 hours ahead."],
      ]
    : [
        // What it's made of is already in the highlights row at the top
        ["Best for", d.best_for],
        ["Delivery", "Gift-wrapped, arranged directly with the recipient."],
        ["Changes", "They can choose another piece from the same house; any difference stays as credit."],
      ];
  const shown = rows.filter((r): r is [string, string] => Boolean(r[1]));
  return (
    <DetailSection eyebrow="Before you give" title="Good to know">
      <dl className="m-0 grid grid-cols-1 gap-x-10 md:grid-cols-2">
        {shown.map(([k, v]) => (
          <div key={k} className="flex flex-col gap-1 border-b border-line py-4">
            <dt className="label-caps text-[10px] text-muted">{k}</dt>
            <dd className="m-0 text-[15px] leading-relaxed">{v}</dd>
          </div>
        ))}
      </dl>
    </DetailSection>
  );
}

// Three rows that keep people exploring as they scroll, each from real catalog data:
// more at the same venue, something that pairs well (another kind of gift in the same country), and others in the same city.
async function Related({ item }: { item: DetailItem }) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("catalog_items")
    .select(`${ITEM_SELECT}, venue_id`)
    .eq("active", true)
    .eq("country", item.country)
    .neq("id", item.id)
    .limit(60);
  const pool = (data ?? []) as unknown as (CatalogItem & { venue_id: string | null })[];
  const used = new Set<string>();
  const take = (list: typeof pool, n = 8) => {
    const out = list.filter((x) => !used.has(x.id)).slice(0, n);
    out.forEach((x) => used.add(x.id));
    return out;
  };

  const sameVenue = take(pool.filter((x) => item.venue_id && x.venue_id === item.venue_id));
  const group = CITIES.find((c) => c.cities.includes(item.city));
  const pairs = take(
    item.kind === "experience"
      ? [...pool.filter((x) => x.kind === "product"), ...pool.filter((x) => x.kind === "experience" && x.category !== item.category)]
      : pool.filter((x) => x.kind === "experience"),
  );
  const sameCity = group ? take(pool.filter((x) => x.kind === "experience" && group.cities.includes(x.city))) : [];

  const rows = [
    { title: `More at ${item.venues?.name ?? "this venue"}`, items: sameVenue, href: undefined },
    { title: item.kind === "experience" ? "Pairs well with" : "Make it an experience", items: pairs, href: undefined },
    { title: `Others in ${group?.label ?? item.city}`, items: sameCity, href: group ? `/cities/${group.id}` : undefined },
  ].filter((r) => r.items.length >= 2);
  if (rows.length === 0) return null;

  return (
    <div className="flex flex-col gap-14 border-t border-line pt-12 md:gap-16 md:pt-16">
      {rows.map((r) => (
        <GiftRow key={r.title} title={r.title} href={r.href}>
          {r.items.map((x) => (
            <GiftCard key={x.id} item={x} compact />
          ))}
        </GiftRow>
      ))}
    </div>
  );
}

// The doubts people have right before starting a gift, answered where they decide.
function faqFor(isExperience: boolean): [string, string][] {
  return [
    ["What if not everyone pays?", "The gift goes ahead when the total is reached. If the deadline comes and it isn't, everyone gets their money back with the Salut Guarantee. The organizer can also cover the rest."],
    ["Do my friends need an account?", "No. They open the link, choose an amount and pay with card, Apple Pay or Google Pay. Only the organizer signs in."],
    ["Can the person receiving it see how much I gave?", "No. They see every name and note, never the amounts. Only the organizer sees who gave what."],
    isExperience
      ? ["Who picks the date?", "The person you're giving it to. They open their surprise page, choose a date that works and get a ticket with a booking code."]
      : ["How is it delivered?", "Gift-wrapped, with every friend's name on the card. The house arranges delivery directly with the recipient."],
    isExperience
      ? ["What if it isn't quite right for them?", "They can change the number of people or pick something else at the same venue. If it costs more, they pay the difference; if less, the rest stays as credit there."]
      : ["What if it isn't quite right for them?", "They can choose another piece from the same house. Any difference stays as credit."],
  ];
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
