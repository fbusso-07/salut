import Link from "next/link";
import { Suspense } from "react";
import MomentsStrip from "@/components/social/MomentsStrip";
import { getPublicMoments } from "@/lib/socialData";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import TierBadge from "@/components/TierBadge";
import ItemPhoto from "@/components/ItemPhoto";
import ItemPrice from "@/components/ItemPrice";
import type { Tier } from "@/lib/catalog";

// Home. Layout follows the approved sketch: full-screen photo hero, magazine grid, Moments,
// "Make my wishlist", then how it works, gifts to keep, concierge and venues.
// The cards are showcase examples (texts fixed here); photos come from Supabase Storage via ItemPhoto,
// so every slug below must exist in catalog_items. The full live catalog is at /gifts.

type Showcase = { slug: string; tier: Tier; title: string; text: string };

const HERO: { slug: string; label: string }[] = [
  { slug: "private-chef-dinner-at-home", label: "Private chef dinner at home" },
  { slug: "spa-day-for-two-nyc", label: "Spa suite, soft light" },
  { slug: "sunrise-balloon-flight", label: "Hot-air balloon at sunrise" },
];

const experiences: Showcase[] = [
  { tier: "prestige", slug: "private-chef-dinner-at-home", title: "Private chef dinner at home", text: "A menu designed around them, wine pairing, service included." },
  { tier: "grand_cru", slug: "sunrise-balloon-flight", title: "Sunrise balloon flight", text: "Above the clouds at dawn, with a champagne breakfast after landing." },
  { tier: "reserve", slug: "spa-day-for-two-nyc", title: "Spa day", text: "Massages, thermal circuit and lunch, on a booked date." },
  { tier: "brut", slug: "tasting-menu-for-two-nyc", title: "Tasting menu", text: "Seven courses at a chef's table, drinks included." },
];

const products: Showcase[] = [
  { tier: "prestige", slug: "fine-swiss-watch", title: "Fine Swiss watch", text: "Engraved on the back with a line from the group." },
  { tier: "grand_cru", slug: "leather-weekender-bag", title: "Leather weekender", text: "Full-grain leather, her initials stamped in gold." },
  { tier: "reserve", slug: "cashmere-robe", title: "Cashmere robe", text: "Pure cashmere in ivory, made to last for years." },
  { tier: "brut", slug: "champagne-and-crystal-set", title: "Champagne and crystal", text: "A vintage bottle and two hand-cut flutes." },
];

const steps = [
  { n: "1", title: "Pick the gift", text: "A real experience with a real date, or a piece to keep. Our concierge helps you choose." },
  { n: "2", title: "Share one link", text: "Friends pay their part in one tap. Salut sends the reminders, so no one chases anyone." },
  { n: "3", title: "Salut books it", text: "The venue confirms the date and the birthday person opens a beautiful gift page." },
];

const wishlistSteps = [
  { n: "I", title: "Add your birthday and wishes", text: "Save the experiences and pieces you would truly love. It takes a minute." },
  { n: "II", title: "Friends tap Remind me", text: "They follow your profile with one tap. No account needed." },
  { n: "III", title: "Salut nudges them", text: "Two weeks before your birthday, we invite them to give together." },
];

function ShieldIcon({ className = "" }: { className?: string }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" className={`shrink-0 ${className}`}>
      <path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z" />
      <path d="M8.5 12l2.5 2.5 4.5-5" />
    </svg>
  );
}

function SectionHead({ eyebrow, title, children }: { eyebrow: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-10 flex flex-wrap items-end justify-between gap-5 md:mb-14">
      <div className="flex max-w-[640px] flex-col gap-4">
        <div className="label-caps text-gold">{eyebrow}</div>
        <h2 className="m-0 font-serif text-[38px] leading-[1.05] font-medium md:text-[56px]">{title}</h2>
      </div>
      {children}
    </div>
  );
}

// Large photo tile with the text laid over a soft gradient
function MagazineTile({ item, big = false, className = "" }: { item: Showcase; big?: boolean; className?: string }) {
  return (
    <Link href={`/gifts/${item.slug}`} className={`zoom-slow group relative block min-w-0 bg-sand text-ivory no-underline ${className}`}>
      <ItemPhoto slug={item.slug} label={item.title} className="absolute inset-0 h-full" loading="lazy" sizes="(min-width: 1024px) 50vw, 100vw" />
      <div aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-ink/80 via-ink/15 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 flex flex-col gap-2.5 p-6 md:p-8">
        <div className="text-[11px] text-gold-light">
          <TierBadge tier={item.tier} withTagline={big} />
        </div>
        <div className={`font-serif leading-[1.05] ${big ? "text-[34px] md:text-[48px]" : "text-[28px] md:text-[32px]"}`}>{item.title}</div>
        {big && <p className="m-0 max-w-[420px] text-[15px] leading-relaxed text-ivory/85">{item.text}</p>}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-ivory/25 pt-3 text-[13px] tracking-[0.02em] text-ivory/90">
          <ItemPrice slug={item.slug}>
            {(from, each) => (
              <>
                <span>From {from}</span>
                <span aria-hidden="true" className="text-gold-light">·</span>
                <span>{each} each for 10 friends</span>
              </>
            )}
          </ItemPrice>
        </div>
      </div>
    </Link>
  );
}

async function HomeMoments() {
  const moments = await getPublicMoments(4);
  if (moments.length === 0) return null;
  return (
    <section id="moments" className="border-t border-line">
      <div className="section-wrap section-pad">
        <SectionHead eyebrow="Salut Moments" title="Real gifts, really lived">
          <Link href="/moments" className="label-caps text-ink underline underline-offset-[6px] decoration-line hover:text-gold">
            See all moments
          </Link>
        </SectionHead>
        <MomentsStrip />
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <div className="min-h-screen bg-ivory text-ink">
      <SiteHeader overlay />

      {/* Hero: full-screen photos slowly cross-fading, headline over a dark gradient */}
      <section className="relative isolate flex min-h-[86svh] items-end overflow-hidden bg-ink text-ivory lg:min-h-[88vh]">
        <div aria-hidden="true" className="absolute inset-0 -z-10">
          {HERO.map((h, i) => (
            <div key={h.slug} className={`hero-slide-${i + 1} absolute inset-0`}>
              <ItemPhoto slug={h.slug} label={h.label} className="h-full" priority={i === 0} loading={i === 0 ? undefined : "lazy"} />
            </div>
          ))}
          <div className="absolute inset-0 bg-linear-to-b from-ink/55 via-ink/10 to-transparent" />
          <div className="absolute inset-0 bg-linear-to-t from-ink/85 via-ink/35 to-transparent" />
        </div>

        <div className="section-wrap pt-28 pb-12 md:pt-36 md:pb-20">
          <div className="flex max-w-[860px] flex-col gap-6 md:gap-7">
            <div className="label-caps text-gold-light">Gifted together</div>
            <h1 className="m-0 font-serif text-[44px] leading-[1.02] font-medium md:text-[80px] lg:text-[92px]">
              The gift no one could give alone.
            </h1>
            <p className="m-0 max-w-[520px] text-[17px] leading-[1.6] text-ivory/85 md:text-[19px]">
              Bring the group together, everyone chips in, Salut books it. No chasing friends for money.
            </p>
            <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
              <Link href="/gifts" className="btn-primary">
                Start my group gift
              </Link>
              <Link
                href="/account/wishlist"
                className="inline-flex items-center justify-center rounded-full border border-ivory/70 px-[29px] py-[15px] text-[15px] font-medium tracking-[0.02em] text-ivory no-underline transition-colors hover:bg-ivory hover:text-ink"
              >
                Make my wishlist
              </Link>
            </div>
            <Link href="/how-it-works#guarantee" className="hidden max-w-[420px] items-center gap-2.5 text-[13px] sm:flex leading-[1.45] text-ivory/80 no-underline hover:text-ivory">
              <ShieldIcon className="text-gold-light" />
              <span>
                <b className="font-semibold text-ivory">Salut Guarantee.</b> If the gift doesn&apos;t happen, everyone gets their money back.
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* Magazine grid of experiences, from Prestige down to Brut */}
      <section id="tiers" className="reveal section-wrap section-pad">
        <SectionHead eyebrow="Experiences" title="Four levels of luxury">
          <p className="m-0 max-w-[380px] text-[15px] leading-relaxed text-muted">
            Real experiences with a booked date. Four gold dots is our most exclusive, one is classic luxury.
          </p>
        </SectionHead>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4 lg:grid-rows-[320px_320px]">
          <MagazineTile item={experiences[0]} big className="h-[480px] md:col-span-2 md:h-[560px] lg:row-span-2 lg:h-auto" />
          <MagazineTile item={experiences[1]} className="h-[340px] md:col-span-2 lg:h-auto" />
          <MagazineTile item={experiences[2]} className="h-[340px] lg:h-auto" />
          <MagazineTile item={experiences[3]} className="h-[340px] lg:h-auto" />
        </div>
        <div className="mt-12 flex justify-center">
          <Link href="/gifts?kind=experience" className="btn-outline">
            All experiences
          </Link>
        </div>
      </section>

      {/* Salut Moments: real gifts shared by the people who received them. Hidden until real Moments exist. */}
      <Suspense fallback={null}>
        <HomeMoments />
      </Suspense>

      {/* Your Salut profile: wishlist + birthday reminders */}
      <section id="wishlist" className="reveal bg-sand">
        <div className="section-wrap section-pad grid grid-cols-1 gap-12 lg:grid-cols-[1fr_1.15fr] lg:gap-20">
          <div className="flex flex-col gap-6">
            <div className="label-caps text-gold">Your Salut profile</div>
            <h2 className="m-0 font-serif text-[38px] leading-[1.05] font-medium md:text-[56px]">Never get a gift you didn&apos;t want again</h2>
            <p className="m-0 max-w-[440px] text-[16px] leading-relaxed text-muted">
              Your birthday, your wishes, one link. The people who love you will know exactly what to give, together.
            </p>
            <div className="pt-2">
              <Link href="/account/wishlist" className="btn-primary">
                Make my wishlist
              </Link>
            </div>
          </div>
          <ol className="m-0 flex list-none flex-col p-0">
            {wishlistSteps.map((s) => (
              <li key={s.n} className="grid grid-cols-[56px_1fr] gap-4 border-t border-line py-7 last:border-b md:grid-cols-[72px_1fr]">
                <span className="font-serif text-[28px] leading-none text-gold md:text-[32px]">{s.n}</span>
                <span className="flex flex-col gap-2">
                  <span className="font-serif text-[26px] leading-[1.1] md:text-[30px]">{s.title}</span>
                  <span className="text-[15px] leading-relaxed text-muted">{s.text}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* How it works + the guarantee */}
      <section id="how" className="reveal section-wrap section-pad">
        <SectionHead eyebrow="How it works" title="Three steps, one unforgettable gift">
          <Link href="/how-it-works" className="label-caps text-ink underline underline-offset-[6px] decoration-line hover:text-gold">
            How Salut works
          </Link>
        </SectionHead>
        <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
          {steps.map((s) => (
            <div key={s.n} className="flex flex-col gap-3 border-t border-ink pt-6">
              <div className="font-serif text-[40px] leading-none text-gold">{s.n}</div>
              <div className="font-serif text-[26px] leading-[1.1]">{s.title}</div>
              <div className="text-[15px] leading-relaxed text-muted">{s.text}</div>
            </div>
          ))}
        </div>
        <Link
          href="/how-it-works#guarantee"
          className="mt-12 flex items-start gap-3 border border-line bg-white p-6 text-[15px] leading-relaxed text-muted no-underline transition-colors hover:border-forest md:items-center md:p-7"
        >
          <ShieldIcon className="mt-0.5 text-forest md:mt-0" />
          <span>
            <b className="font-semibold text-ink">The Salut Guarantee.</b> If the gift doesn&apos;t happen, every friend gets their money back. No forms, no chasing.
          </span>
        </Link>
      </section>

      {/* Gifts to keep */}
      <section id="products" className="reveal border-t border-line">
        <div className="section-wrap section-pad">
          <SectionHead eyebrow="Gifts" title="Pieces to keep">
            <p className="m-0 max-w-[380px] text-[15px] leading-relaxed text-muted">
              From trusted houses, delivered wrapped with every friend&apos;s name on the card.
            </p>
          </SectionHead>
          <div className="grid grid-cols-2 gap-x-3 gap-y-10 md:gap-x-5 lg:grid-cols-4">
            {products.map((p) => (
              <Link key={p.slug} href={`/gifts/${p.slug}`} className="group flex min-w-0 flex-col gap-4 text-ink no-underline">
                <div className="zoom-slow relative aspect-[4/5] bg-sand">
                  <ItemPhoto slug={p.slug} label={p.title} className="absolute inset-0 h-full" loading="lazy" sizes="(min-width: 1024px) 33vw, 50vw" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <div className="text-[10px] font-semibold text-gold md:text-[11px]">
                    <TierBadge tier={p.tier} withTagline={false} />
                  </div>
                  <div className="font-serif text-[21px] leading-[1.1] md:text-[26px]">{p.title}</div>
                  <div className="text-[13px] text-muted">
                    <ItemPrice slug={p.slug}>{(from, each) => <>From {from} · <span className="font-medium text-forest">{each} each</span></>}</ItemPrice>
                  </div>
                </div>
              </Link>
            ))}
          </div>
          <div className="mt-12 flex justify-center">
            <Link href="/gifts?kind=product" className="btn-outline">
              All gifts
            </Link>
          </div>
        </div>
      </section>

      {/* AI concierge (OpenAI) */}
      <section className="reveal bg-forest text-ivory">
        <div className="section-wrap flex flex-wrap items-center justify-between gap-10 py-18 md:py-24">
          <div className="flex flex-[1_1_420px] flex-col gap-4">
            <div className="label-caps text-gold-light">The Salut concierge</div>
            <h2 className="m-0 font-serif text-[38px] leading-[1.05] font-medium md:text-[52px]">Not sure what to give?</h2>
            <p className="m-0 max-w-[520px] text-[17px] leading-[1.6] text-ivory/80">
              Answer a few questions about the birthday person. Our concierge suggests the gift that fits the group&apos;s budget.
            </p>
          </div>
          <Link
            href="/quiz"
            className="inline-flex items-center justify-center rounded-full bg-ivory px-[30px] py-4 text-[15px] font-medium tracking-[0.02em] text-forest no-underline transition-colors hover:bg-white"
          >
            Take the 1-minute quiz
          </Link>
        </div>
      </section>

      {/* For venues */}
      <section id="venues" className="reveal section-wrap py-16 md:py-20">
        <div className="flex flex-wrap items-center justify-between gap-8">
          <div className="flex max-w-[620px] flex-col gap-3">
            <div className="label-caps text-gold">For venues</div>
            <p className="m-0 font-serif text-[30px] leading-[1.15] md:text-[36px]">Be the gift everyone chips in for. List your experience for free.</p>
          </div>
          <Link href="/venues" className="btn-outline">
            Discover Salut for venues
          </Link>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
