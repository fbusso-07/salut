import Link from "next/link";
import RecentlyViewed from "@/components/catalog/RecentlyViewed";
import { Suspense } from "react";
import MomentsStrip from "@/components/social/MomentsStrip";
import { getPublicMoments } from "@/lib/socialData";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import TierBadge from "@/components/TierBadge";
import ItemPhoto from "@/components/ItemPhoto";
import ItemPrice from "@/components/ItemPrice";
import PhotoBox from "@/components/PhotoBox";
import { OCCASIONS, type Tier } from "@/lib/catalog";

// Home, rebuilt from the approved sketch (Dec 16): show the PRODUCT (a live group gift on a phone),
// people celebrating instead of objects, and sections that alternate light / dark / photo.
// Mood photos: Pexels (free license, no attribution required). Catalog photos: Supabase via ItemPhoto.
// The phone screens are illustrations of the real pages (marked "Example"), not real activity.
const PHOTO = {
  hero: "https://images.pexels.com/photos/5962044/pexels-photo-5962044.jpeg", // friends toasting under string lights
  band: "https://images.pexels.com/photos/10071288/pexels-photo-10071288.jpeg", // candlelit toast at dusk
};

type Showcase = { slug: string; tier: Tier; title: string };

const levels: Showcase[] = [
  { tier: "prestige", slug: "private-chef-dinner-at-home", title: "Private chef dinner" },
  { tier: "grand_cru", slug: "sunrise-balloon-flight", title: "Sunrise balloon flight" },
  { tier: "reserve", slug: "spa-day-for-two-nyc", title: "Spa day" },
  { tier: "brut", slug: "tasting-menu-for-two-nyc", title: "Tasting menu" },
];

const trust = [
  { title: "Real date booked", text: "Not a voucher in a drawer" },
  { title: "No account for friends", text: "One link, one tap" },
  { title: "Secure with Stripe", text: "Card, Apple Pay, Google Pay" },
  { title: "Salut Guarantee", text: "Money back if it doesn't happen" },
];

function ShieldIcon({ className = "" }: { className?: string }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" className={`shrink-0 ${className}`}>
      <path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z" />
      <path d="M8.5 12l2.5 2.5 4.5-5" />
    </svg>
  );
}

function Check({ className = "" }: { className?: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" className={`shrink-0 ${className}`}>
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

// The group gift page as friends see it on their phone (illustration)
function GiftPhoneCard() {
  return (
    <div className="w-[260px] rounded-[28px] bg-white p-5 shadow-[0_30px_60px_-20px_rgba(20,20,20,0.45)] ring-1 ring-ink/5">
      <div className="flex items-center justify-between">
        <span className="label-caps text-[10px] text-gold">Sofía&apos;s 30th</span>
        <span className="rounded-full bg-sand px-2 py-0.5 text-[10px] text-muted">Example</span>
      </div>
      <div className="mt-2 font-serif text-[26px] leading-[1.05]">Spa day</div>
      <div className="mt-4 flex items-baseline justify-between">
        <span className="font-serif text-[30px] leading-none text-forest">US$344</span>
        <span className="text-[13px] text-muted">of US$420</span>
      </div>
      <div className="mt-3 h-[6px] overflow-hidden rounded-full bg-sand">
        <div className="h-full w-[82%] rounded-full bg-forest" />
      </div>
      <div className="mt-2 text-[12px] text-muted">8 of 10 friends in · 2 days left</div>
      <div className="mt-4 flex -space-x-2" aria-hidden="true">
        {["A", "M", "L", "J", "T"].map((l, i) => (
          <span key={l} className={`flex h-7 w-7 items-center justify-center rounded-full border-2 border-white text-[11px] font-medium text-ivory ${i % 2 ? "bg-forest-2" : "bg-gold"}`}>
            {l}
          </span>
        ))}
        <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-sand text-[10px] text-muted">+3</span>
      </div>
      <div className="mt-5 rounded-full bg-forest py-3 text-center text-[14px] font-medium text-ivory">Chip in US$42</div>
    </div>
  );
}

// Small phone frame for the "how it works" screens
function MiniPhone({ children }: { children: React.ReactNode }) {
  return (
    <div aria-hidden="true" className="mx-auto h-[300px] w-[200px] overflow-hidden rounded-[26px] border-[6px] border-ink/80 bg-ivory text-ink shadow-[0_24px_50px_-24px_rgba(0,0,0,0.6)]">
      {children}
    </div>
  );
}

async function HomeMoments() {
  const moments = await getPublicMoments(4);
  if (moments.length === 0) return null;
  return (
    <section id="moments" className="reveal section-wrap section-pad">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
        <div className="flex flex-col gap-3">
          <div className="label-caps text-gold">Salut Moments</div>
          <h2 className="m-0 font-serif text-[38px] leading-[1.05] font-medium md:text-[52px]">Real gifts, really lived</h2>
        </div>
        <Link href="/moments" className="label-caps text-ink underline decoration-line underline-offset-[6px] hover:text-gold">
          See all moments
        </Link>
      </div>
      <MomentsStrip />
    </section>
  );
}

export default function Home() {
  return (
    <div className="min-h-screen bg-ivory text-ink">
      <SiteHeader />

      {/* 1. Hero: promise on the left, people + the product on the right */}
      <section className="section-wrap grid grid-cols-1 items-center gap-12 pt-10 pb-24 md:pt-16 lg:grid-cols-[1fr_1.05fr] lg:gap-16 lg:pb-24">
        <div className="flex flex-col gap-6">
          {/* Seasonal note (December). Change or remove it when the season ends. */}
          <Link href="/occasions" className="inline-flex items-center gap-2 self-start rounded-full border border-line bg-white px-3.5 py-1.5 text-[13px] text-muted no-underline hover:border-forest hover:text-ink">
            <span aria-hidden="true">✦</span> Holiday season: a group gift link takes one minute <span aria-hidden="true" className="text-gold">→</span>
          </Link>
          <div className="label-caps text-gold">Gifted together</div>
          <h1 className="m-0 font-serif text-[46px] leading-[1.02] font-medium md:text-[72px] lg:text-[80px]">
            Not a gift card. <em className="text-forest">A date.</em>
          </h1>
          <p className="m-0 max-w-[480px] text-[17px] leading-[1.6] text-muted md:text-[19px]">
            A real place, a real day, and every friend&apos;s name on it. Everyone chips in from one link, they pick the day, and you raise a glass together.
          </p>
          <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:gap-4">
            <Link href="/gifts" className="btn-primary">
              Start my group gift
            </Link>
            <Link href="#how" className="btn-outline">
              See how it works
            </Link>
          </div>
          <Link href="/how-it-works#guarantee" className="flex max-w-[440px] items-center gap-2.5 pt-1 text-[14px] leading-[1.45] text-muted no-underline hover:text-ink">
            <ShieldIcon className="text-forest" />
            <span>
              <b className="font-semibold text-ink">Salut Guarantee.</b> If it doesn&apos;t happen, everyone gets their money back.
            </span>
          </Link>
        </div>

        <div className="relative">
          <div className="relative h-[520px] overflow-hidden rounded-[28px] md:h-[600px]">
            <PhotoBox src={PHOTO.hero} label="Friends toasting together under string lights" className="h-full" priority sizes="(min-width: 1024px) 52vw, 100vw" />
            <div aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-ink/35 via-transparent to-transparent" />
          </div>
          {/* The live gift page, floating over the photo */}
          <div className="absolute -bottom-16 left-1/2 origin-bottom -translate-x-1/2 scale-[0.88] sm:left-auto sm:-left-8 sm:translate-x-0 sm:scale-100 md:bottom-10">
            <GiftPhoneCard />
          </div>
          <div className="toast-in absolute top-5 right-5 flex items-center gap-2.5 rounded-full bg-ink/90 py-2 pr-4 pl-2 text-[13px] text-ivory md:top-8 md:right-8" aria-hidden="true">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gold-light text-[12px] font-semibold text-ink">A</span>
            Ana chipped in · just now
          </div>
        </div>
      </section>

      {/* 2. Trust strip */}
      <section className="border-y border-line bg-white/60">
        <ul className="section-wrap m-0 grid list-none grid-cols-2 gap-x-6 gap-y-6 py-8 md:grid-cols-4 md:py-10">
          {trust.map((t) => (
            <li key={t.title} className="flex items-start gap-3">
              <Check className="mt-0.5 text-forest" />
              <span className="flex flex-col gap-0.5">
                <span className="text-[15px] font-medium">{t.title}</span>
                <span className="text-[13px] text-muted">{t.text}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* 2b. Browse by occasion, like the top gifting sites */}
      <section className="section-wrap pt-12 md:pt-16">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:gap-8">
          <span className="label-caps shrink-0 text-gold">Gift for</span>
          <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0">
            {OCCASIONS.map((o) => (
              <Link key={o.id} href={o.id === "team" ? "/teams" : `/occasions/${o.id}`} className="inline-flex h-11 shrink-0 items-center rounded-full border border-line bg-white px-5 text-[14px] text-ink no-underline transition-colors hover:border-forest hover:text-forest">
                {o.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 2c. Recently viewed (this browser only; hidden for first-time visitors) */}
      <RecentlyViewed className="section-wrap pt-10" />

      <div className="h-12 md:h-16" />

      {/* 3. How it works, shown with the real screens */}
      <section id="how" className="cv-auto bg-forest text-ivory">
        <div className="reveal section-wrap section-pad">
          <div className="mx-auto mb-14 flex max-w-[640px] flex-col items-center gap-4 text-center">
            <div className="label-caps text-gold-light">How it works</div>
            <h2 className="m-0 font-serif text-[40px] leading-[1.05] font-medium md:text-[58px]">Three taps. Nobody chases anybody.</h2>
            <p className="m-0 text-[16px] leading-relaxed text-ivory/80">
              The organizer picks, friends pay from one link, the person you&apos;re celebrating opens a page made for them.
            </p>
          </div>
          <ol className="m-0 grid list-none grid-cols-1 gap-14 p-0 md:grid-cols-3 md:gap-8">
            <li className="flex flex-col gap-6">
              <MiniPhone>
                <div className="p-3">
                  <div className="label-caps text-[8px] text-gold">The collection</div>
                  <div className="mt-2 grid grid-cols-2 gap-1.5">
                    {levels.map((l) => (
                      <div key={l.slug} className="relative h-[110px] overflow-hidden rounded-md bg-sand">
                        <ItemPhoto slug={l.slug} label={l.title} className="absolute inset-0 h-full" loading="lazy" sizes="120px" />
                      </div>
                    ))}
                  </div>
                </div>
              </MiniPhone>
              <div className="flex flex-col gap-2 text-center">
                <span className="font-serif text-[28px] leading-none text-gold-light">I</span>
                <span className="font-serif text-[26px] leading-[1.1]">Pick something unforgettable</span>
                <span className="text-[15px] leading-relaxed text-ivory/75">A real experience with a real date, or a piece to keep. Not sure? The concierge suggests three.</span>
              </div>
            </li>
            <li className="flex flex-col gap-6">
              <MiniPhone>
                <div className="flex h-full flex-col gap-2 bg-[#E9E2D3] p-3 text-[11px]">
                  <div className="max-w-[80%] self-start rounded-xl rounded-tl-sm bg-white px-2.5 py-2">Sofía turns 30! Spa day, US$42 each 🥂</div>
                  <div className="max-w-[85%] self-start overflow-hidden rounded-xl bg-white">
                    <div className="bg-forest px-2.5 py-2 font-serif text-[14px] text-ivory">Join Sofía&apos;s group gift</div>
                    <div className="px-2.5 py-1.5 text-[10px] text-muted">salut · tap to chip in</div>
                  </div>
                  <div className="max-w-[70%] self-end rounded-xl rounded-tr-sm bg-[#D7F2C9] px-2.5 py-2">I&apos;m in!</div>
                  <div className="max-w-[70%] self-end rounded-xl rounded-tr-sm bg-[#D7F2C9] px-2.5 py-2">Done ✓</div>
                </div>
              </MiniPhone>
              <div className="flex flex-col gap-2 text-center">
                <span className="font-serif text-[28px] leading-none text-gold-light">II</span>
                <span className="font-serif text-[26px] leading-[1.1]">Share one link</span>
                <span className="text-[15px] leading-relaxed text-ivory/75">Friends pay their part from WhatsApp, no account. Salut sends the reminders.</span>
              </div>
            </li>
            <li className="flex flex-col gap-6">
              <MiniPhone>
                <div className="flex h-full flex-col justify-center p-4">
                  <div className="rounded-xl border border-line bg-white p-3">
                    <div className="label-caps text-[8px] text-gold">Your ticket</div>
                    <div className="mt-1 font-serif text-[18px] leading-tight">Spa day</div>
                    <div className="mt-1 text-[11px] text-muted">Sat 14 March · 11:00</div>
                    <div className="mt-3 border-t border-dashed border-line pt-2 font-mono text-[11px]">BK-7Q4M2D</div>
                    <div className="mt-2 inline-flex rounded-full bg-forest/10 px-2 py-0.5 text-[10px] font-medium text-forest">Booked</div>
                  </div>
                </div>
              </MiniPhone>
              <div className="flex flex-col gap-2 text-center">
                <span className="font-serif text-[28px] leading-none text-gold-light">III</span>
                <span className="font-serif text-[26px] leading-[1.1]">They pick the date. Salut!</span>
                <span className="text-[15px] leading-relaxed text-ivory/75">The person you&apos;re celebrating opens a surprise page, picks the date and gets the ticket.</span>
              </div>
            </li>
          </ol>
        </div>
      </section>

      {/* 4. Full-bleed photo band */}
      <section className="cv-auto relative isolate flex h-[420px] items-end overflow-hidden md:h-[560px]">
        <PhotoBox src={PHOTO.band} label="Friends toasting by candlelight" className="absolute inset-0 -z-10 h-full" loading="lazy" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-ink/75 via-ink/20 to-transparent" />
        <div className="section-wrap pb-12 md:pb-16">
          <p className="m-0 max-w-[760px] font-serif text-[34px] leading-[1.1] text-ivory italic md:text-[54px]">
            Ten friends. One afternoon they&apos;ll talk about for years.
          </p>
        </div>
      </section>

      {/* 5. Four levels, one card each, real prices */}
      <section id="tiers" className="cv-auto reveal section-wrap section-pad">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-5 md:mb-12">
          <div className="flex flex-col gap-3">
            <div className="label-caps text-gold">The collection</div>
            <h2 className="m-0 font-serif text-[40px] leading-[1.05] font-medium md:text-[58px]">Four levels of luxury</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/gifts?kind=experience" className="rounded-full border border-ink px-4 py-2 text-[13px] text-ink no-underline hover:bg-ink hover:text-ivory">
              Experiences
            </Link>
            <Link href="/gifts?kind=product" className="rounded-full border border-line px-4 py-2 text-[13px] text-ink no-underline hover:border-ink">
              Gifts to keep
            </Link>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">
          {levels.map((l) => (
            <Link key={l.slug} href={`/gifts/${l.slug}`} className="group flex min-w-0 flex-col gap-3 text-ink no-underline">
              <div className="zoom-slow relative aspect-[3/4] overflow-hidden rounded-2xl bg-sand">
                <ItemPhoto slug={l.slug} label={l.title} className="absolute inset-0 h-full" loading="lazy" sizes="(min-width: 1024px) 25vw, 50vw" />
              </div>
              <div className="text-[10px] font-semibold text-gold md:text-[11px]">
                <TierBadge tier={l.tier} withTagline={false} />
              </div>
              <div className="font-serif text-[22px] leading-[1.1] md:text-[26px]">{l.title}</div>
              <div className="text-[14px] text-muted">
                <ItemPrice slug={l.slug}>
                  {(_from, each, friends) => (
                    <>
                      <span className="font-medium text-forest">{each} each</span> · {friends} friends
                    </>
                  )}
                </ItemPrice>
              </div>
            </Link>
          ))}
        </div>
        <div className="mt-12 flex justify-center">
          <Link href="/gifts" className="btn-outline">
            See the whole collection
          </Link>
        </div>
      </section>

      {/* 6. The reveal */}
      <section className="cv-auto border-t border-line">
        <div className="reveal section-wrap section-pad grid grid-cols-1 items-center gap-14 lg:grid-cols-2 lg:gap-20">
          <div aria-hidden="true" className="order-2 mx-auto lg:order-1">
            <div className="h-[520px] w-[270px] overflow-hidden rounded-[40px] border-[8px] border-ink bg-ink shadow-[0_40px_80px_-30px_rgba(20,20,20,0.5)]">
              <div className="relative flex h-full flex-col justify-end gap-4 p-6 text-ivory">
                <PhotoBox src={PHOTO.hero} label="" className="absolute inset-0 h-full opacity-70" loading="lazy" sizes="270px" />
                <div className="absolute inset-0 bg-linear-to-t from-ink via-ink/40 to-transparent" />
                <div className="relative flex flex-col gap-4">
                  <div className="label-caps text-[9px] text-gold-light">Birthday · a surprise</div>
                  <div className="font-serif text-[32px] leading-[1.05]">Sofía, your friends have a surprise for you.</div>
                  <div className="rounded-full bg-ivory py-3 text-center text-[14px] font-medium text-forest">Open your gift</div>
                </div>
              </div>
            </div>
          </div>
          <div className="order-1 flex flex-col gap-5 lg:order-2">
            <div className="label-caps text-gold">The moment</div>
            <h2 className="m-0 font-serif text-[40px] leading-[1.05] font-medium md:text-[58px]">
              Not a gift card. <em className="text-forest">A reveal.</em>
            </h2>
            <p className="m-0 max-w-[480px] text-[17px] leading-relaxed text-muted">
              On the day, the person you&apos;re celebrating gets a page made for them: their photo, every friend&apos;s name and note, and a button to pick the date.
              What each friend gave stays private, always.
            </p>
            <div className="pt-2">
              <Link href="/how-it-works" className="btn-outline">
                How the surprise works
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Salut Moments: hidden until real ones exist */}
      <Suspense fallback={null}>
        <HomeMoments />
      </Suspense>

      {/* 7. Wishlist + profile */}
      <section id="wishlist" className="cv-auto bg-sand">
        <div className="reveal section-wrap section-pad grid grid-cols-1 items-center gap-12 lg:grid-cols-[1fr_1fr] lg:gap-20">
          <div className="flex flex-col gap-5">
            <div className="label-caps text-gold">Your Salut profile</div>
            <h2 className="m-0 font-serif text-[40px] leading-[1.05] font-medium md:text-[56px]">Never get a gift you didn&apos;t want again.</h2>
            <p className="m-0 max-w-[460px] text-[17px] leading-relaxed text-muted">
              Save what you&apos;d love, share one link. Two weeks before your birthday, Salut reminds your friends to give it together.
            </p>
            <div className="pt-2">
              <Link href="/account/wishlist" className="btn-primary">
                Make my wishlist
              </Link>
            </div>
          </div>
          <div aria-hidden="true" className="mx-auto w-full max-w-[420px] rounded-[28px] bg-white p-6 shadow-[0_30px_60px_-30px_rgba(20,20,20,0.35)]">
            <div className="flex items-center gap-4">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-forest font-serif text-[24px] text-ivory">S</span>
              <div className="flex min-w-0 flex-col">
                <span className="font-serif text-[24px] leading-tight">Sofía Martín</span>
                <span className="text-[13px] text-muted">@sofia · Buenos Aires</span>
              </div>
              <span className="ml-auto rounded-full bg-sand px-2 py-0.5 text-[10px] text-muted">Example</span>
            </div>
            <div className="mt-4 flex items-center justify-between rounded-xl bg-ivory px-4 py-3 text-[14px]">
              <span>🎂 Birthday in 12 days</span>
              <span className="rounded-full bg-forest px-3 py-1.5 text-[12px] font-medium text-ivory">Remind me</span>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {[
                { slug: "spa-day-for-two-buenos-aires", t: "Spa day" },
                { slug: "malbec-tasting-palermo", t: "Malbec tasting" },
                { slug: "cashmere-robe", t: "Cashmere robe" },
              ].map((w) => (
                <div key={w.slug} className="flex min-w-0 flex-col gap-1.5">
                  <div className="relative aspect-square overflow-hidden rounded-lg bg-sand">
                    <ItemPhoto slug={w.slug} label={w.t} className="absolute inset-0 h-full" loading="lazy" sizes="130px" />
                    <span className="absolute top-1.5 right-1.5 text-[13px] text-ivory drop-shadow">♥</span>
                  </div>
                  <span className="truncate text-[12px]">{w.t}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 8. Concierge (OpenAI) */}
      <section className="cv-auto section-wrap py-16 md:py-20">
        <div className="flex flex-wrap items-center justify-between gap-6 rounded-[28px] border border-line bg-white px-7 py-8 md:px-12 md:py-10">
          <div className="flex flex-col gap-2">
            <div className="label-caps text-gold">The Salut concierge</div>
            <p className="m-0 font-serif text-[30px] leading-[1.1] md:text-[38px]">Not sure what to give? Ask the concierge.</p>
          </div>
          <Link href="/quiz" className="btn-primary">
            Take the 1-minute quiz
          </Link>
        </div>
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 text-[15px] text-muted">
          <span>Run a venue? Be the gift everyone chips in for. Listing is free.</span>
          <Link href="/venues" className="label-caps text-ink underline decoration-line underline-offset-[6px] hover:text-gold">
            Salut for venues
          </Link>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
