import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import TierBadge from "@/components/TierBadge";
import ItemPhoto from "@/components/ItemPhoto";
import type { Tier } from "@/lib/catalog";

// Home page (step 1). Content mirrors the approved prototype.
// The cards below are showcase examples (texts fixed here); their photos come from Supabase Storage.
// The full live catalog is at /gifts.

type TierCard = {
  slug: string;
  tier: Tier;
  title: string;
  text: string;
  total: string;
  each: string;
  style: "black" | "green" | "light";
};

const experiences: TierCard[] = [
  { tier: "prestige", slug: "private-chef-dinner-at-home", title: "Private chef dinner at home", text: "Menu designed for her, wine pairing, service included.", total: "From US$1,500", each: "US$150 each", style: "black" },
  { tier: "grand_cru", slug: "sunrise-balloon-flight", title: "Sunrise hot-air balloon flight", text: "For two, with champagne breakfast after landing.", total: "US$600–1,500", each: "US$60–150 each", style: "green" },
  { tier: "reserve", slug: "spa-day-for-two-nyc", title: "Spa day for two", text: "Massages, thermal circuit and lunch, on a booked date.", total: "US$300–600", each: "US$30–60 each", style: "light" },
  { tier: "brut", slug: "tasting-menu-for-two-nyc", title: "Tasting menu for two", text: "Seven courses at a chef's table, drinks included.", total: "US$150–300", each: "US$15–30 each", style: "light" },
];

const products = [
  { tier: "prestige" as Tier, slug: "fine-swiss-watch", title: "Fine Swiss watch", text: "Engraved on the back with a line from the group.", total: "From US$1,500", each: "US$150 each" },
  { tier: "grand_cru" as Tier, slug: "leather-weekender-bag", title: "Leather weekender bag", text: "Full-grain leather, her initials stamped in gold.", total: "US$600–1,500", each: "US$60–150 each" },
  { tier: "reserve" as Tier, slug: "cashmere-robe", title: "Cashmere robe", text: "Pure cashmere in ivory, made to last for years.", total: "US$300–600", each: "US$30–60 each" },
  { tier: "brut" as Tier, slug: "champagne-and-crystal-set", title: "Champagne and crystal set", text: "A vintage bottle and two hand-cut flutes.", total: "US$150–300", each: "US$15–30 each" },
];

const steps = [
  { n: "1", title: "Pick the gift", text: "A real experience with a real date, or a premium product. Our AI helps you choose." },
  { n: "2", title: "Share one link", text: "Friends pay their part in one tap and vote for their favorite option. Salut sends the reminders." },
  { n: "3", title: "Salut books it", text: "The venue confirms the date and the birthday person gets a beautiful gift page." },
];

const tierStyles = {
  black: { box: "bg-ink text-ivory", label: "text-gold-light", body: "text-[#CFC8BA]", rule: "border-[#3A3A3A]", each: "text-gold-light" },
  green: { box: "bg-forest text-ivory", label: "text-gold-light", body: "text-[#D3DDD6]", rule: "border-[#3D5A4C]", each: "text-gold-light" },
  light: { box: "bg-white border border-line", label: "text-gold font-semibold", body: "text-muted", rule: "border-line", each: "text-forest font-semibold" },
};

function ShieldIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1F3D2F" strokeWidth="1.6" aria-hidden="true" className="shrink-0">
      <path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z" />
      <path d="M8.5 12l2.5 2.5 4.5-5" />
    </svg>
  );
}

export default function Home() {
  return (
    <div className="min-h-screen bg-ivory text-ink">
      <SiteHeader />

      {/* Hero: emotional headline + practical subtitle + guarantee next to the button */}
      <section className="section-wrap flex flex-wrap items-center gap-14 pt-12 pb-20 md:pt-20 md:pb-28">
        <div className="flex min-w-0 flex-[1_1_460px] flex-col gap-7">
          <div className="label-caps text-gold">Gifted together</div>
          <h1 className="m-0 font-serif text-[52px] leading-[1.02] font-medium md:text-[76px]">
            The gift no one could give alone.
          </h1>
          <p className="m-0 max-w-[480px] text-[18px] leading-[1.6] text-muted md:text-[19px]">
            Bring the group together, everyone chips in, Salut books it. No chasing friends for money.
          </p>
          <div className="flex flex-wrap items-center gap-6 pt-1">
            <Link href="/gifts" className="btn-primary">
              Start my group gift
            </Link>
            <Link href="/how-it-works#guarantee" className="flex max-w-[260px] items-center gap-2.5 text-[13px] leading-[1.45] text-muted no-underline hover:text-ink">
              <ShieldIcon />
              <span>
                <b className="font-semibold text-ink">Salut Guarantee.</b> If the gift doesn&apos;t happen, everyone gets their money back.
              </span>
            </Link>
          </div>
        </div>

        <div className="relative min-w-0 flex-[1_1_440px]">
          <ItemPhoto slug="spa-day-for-two-nyc" label="Spa suite, soft light" className="h-[440px] md:h-[580px]" />
          {/* Example group gift card with progress bar */}
          <div className="absolute bottom-12 left-4 flex w-[280px] flex-col gap-2.5 border border-line bg-white p-[22px] shadow-[0_12px_32px_rgba(20,20,20,0.08)] md:-left-7">
            <div className="label-caps text-gold">For Sofía · Réserve</div>
            <div className="font-serif text-[26px]">Spa day for two</div>
            <div className="h-1 bg-line">
              <div className="h-1 w-[72%] bg-forest" />
            </div>
            <div className="flex justify-between text-[13px] text-muted">
              <span>US$216 of 300</span>
              <span>9 of 12 in</span>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="border-y border-line bg-sand">
        <div className="section-wrap py-16 md:py-20">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div className="label-caps text-gold">How it works</div>
            <Link href="/how-it-works" className="label-caps text-ink underline-offset-4 hover:text-gold">Learn more</Link>
          </div>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-10">
            {steps.map((s) => (
              <div key={s.n} className="flex flex-col gap-3 border-t border-ink pt-6">
                <div className="font-serif text-[40px] leading-none text-gold">{s.n}</div>
                <div className="font-serif text-[26px] leading-[1.1]">{s.title}</div>
                <div className="text-[15px] leading-relaxed text-muted">{s.text}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Experiences by tier, from Prestige down to Brut */}
      <section id="tiers" className="section-wrap section-pad">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-5">
          <div className="flex flex-col gap-4">
            <div className="label-caps text-gold">Experiences</div>
            <h2 className="m-0 font-serif text-[40px] leading-[1.05] font-medium md:text-[56px]">Four levels of luxury</h2>
          </div>
          <p className="m-0 max-w-[380px] text-[15px] leading-relaxed text-muted">
            Real experiences with a booked date. Four gold dots is our highest level, one is classic luxury. Price per person for 10 friends.
          </p>
        </div>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(250px,1fr))] gap-5">
          {experiences.map((t) => {
            const st = tierStyles[t.style];
            return (
              <div key={t.tier} className={`flex flex-col ${st.box}`}>
                <ItemPhoto slug={t.slug} label={t.title} className="h-[220px]" />
                <div className="flex grow flex-col gap-3.5 p-7">
                  <div className={`text-xs ${st.label}`}>
                    <TierBadge tier={t.tier} />
                  </div>
                  <div className="font-serif text-[30px] leading-[1.1]">{t.title}</div>
                  <div className={`grow text-sm leading-relaxed ${st.body}`}>{t.text}</div>
                  <div className={`flex justify-between border-t pt-3.5 text-sm ${st.rule}`}>
                    <span>{t.total}</span>
                    <span className={st.each}>{t.each}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-12 flex justify-center">
          <Link href="/gifts?kind=experience" className="btn-outline">All experiences</Link>
        </div>
      </section>

      {/* Premium products */}
      <section id="products" className="border-t border-line">
        <div className="section-wrap section-pad">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-5">
            <div className="flex flex-col gap-4">
              <div className="label-caps text-gold">Gifts</div>
              <h2 className="m-0 font-serif text-[40px] leading-[1.05] font-medium md:text-[56px]">Gifts to keep</h2>
            </div>
            <p className="m-0 max-w-[380px] text-[15px] leading-relaxed text-muted">
              Premium pieces from trusted houses. Delivered wrapped, with every friend&apos;s name on the card. Price per person for 10 friends.
            </p>
          </div>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(250px,1fr))] gap-5">
            {products.map((p) => (
              <div key={p.title} className="flex flex-col border border-line bg-white">
                <ItemPhoto slug={p.slug} label={p.title} className="h-[220px]" />
                <div className="flex grow flex-col gap-2.5 p-6">
                  <div className="text-xs font-semibold text-gold">
                    <TierBadge tier={p.tier} />
                  </div>
                  <div className="font-serif text-[26px] leading-[1.1]">{p.title}</div>
                  <div className="grow text-sm leading-relaxed text-muted">{p.text}</div>
                  <div className="flex justify-between border-t border-line pt-3 text-sm">
                    <span>{p.total}</span>
                    <span className="font-semibold text-forest">{p.each}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-12 flex justify-center">
            <Link href="/gifts?kind=product" className="btn-outline">All gifts</Link>
          </div>
        </div>
      </section>

      {/* AI quiz (OpenAI) */}
      <section className="bg-forest text-ivory">
        <div className="section-wrap flex flex-wrap items-center justify-between gap-10 py-18 md:py-24">
          <div className="flex flex-[1_1_420px] flex-col gap-4">
            <div className="label-caps text-gold-light">The Salut concierge</div>
            <h2 className="m-0 font-serif text-[40px] leading-[1.05] font-medium md:text-[52px]">Not sure what to give?</h2>
            <p className="m-0 text-[17px] leading-[1.6] text-[#D3DDD6]">
              Answer a few questions about the birthday person. Our AI suggests the gift that fits the group&apos;s budget.
            </p>
          </div>
          <Link href="/quiz" className="inline-flex items-center justify-center rounded-full bg-ivory px-[30px] py-4 text-[15px] font-medium tracking-[0.02em] text-forest no-underline transition-colors hover:bg-white">Take the 1-minute quiz</Link>
        </div>
      </section>

      {/* For venues */}
      <section id="venues" className="section-wrap py-16 md:py-20">
        <div className="flex flex-wrap items-center justify-between gap-8">
          <div className="flex max-w-[620px] flex-col gap-3">
            <div className="label-caps text-gold">For venues</div>
            <p className="m-0 font-serif text-[30px] leading-[1.15] md:text-[36px]">Be the gift everyone chips in for. List your experience for free.</p>
          </div>
          <Link href="/venues" className="btn-outline">Discover Salut for venues</Link>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
