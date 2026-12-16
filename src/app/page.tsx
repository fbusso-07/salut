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
      <section className="mx-auto flex max-w-[1240px] flex-wrap items-center gap-14 px-8 pt-12 pb-20">
        <div className="flex min-w-0 flex-[1_1_460px] flex-col gap-6">
          <div className="text-xs font-semibold tracking-[0.24em] text-gold">GIFTED TOGETHER</div>
          <h1 className="m-0 font-serif text-[52px] leading-[1.02] font-medium md:text-[72px]">
            The gift no one could give alone.
          </h1>
          <p className="m-0 max-w-[480px] text-[19px] leading-[1.55] text-muted">
            Bring the group together, everyone chips in, Salut books it. No chasing friends for money.
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/gifts" className="rounded-full bg-forest px-[30px] py-[18px] text-base font-medium text-ivory no-underline hover:bg-ink">
              Start my group gift
            </Link>
            <div className="flex max-w-[250px] items-center gap-2.5 text-[13px] leading-[1.4] text-muted">
              <ShieldIcon />
              <span>
                <b className="text-ink">Salut Guarantee.</b> If the gift doesn&apos;t happen, everyone gets their money back.
              </span>
            </div>
          </div>
        </div>

        <div className="relative min-w-0 flex-[1_1_440px]">
          <ItemPhoto slug="spa-day-for-two-nyc" label="Spa suite, soft light" className="h-[440px] rounded md:h-[520px]" />
          {/* Example group gift card with progress bar */}
          <div className="absolute bottom-12 left-4 flex w-[280px] flex-col gap-2.5 border border-line bg-white p-[22px] shadow-[0_12px_32px_rgba(20,20,20,0.08)] md:-left-7">
            <div className="text-xs font-semibold tracking-[0.12em] text-gold">FOR SOFÍA · RÉSERVE</div>
            <div className="font-serif text-[26px]">Spa day for two</div>
            <div className="h-1.5 rounded bg-[#EDE7DA]">
              <div className="h-1.5 w-[72%] rounded bg-forest" />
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
        <div className="mx-auto grid max-w-[1240px] grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-10 px-8 py-14">
          {steps.map((s) => (
            <div key={s.n} className="flex flex-col gap-2.5">
              <div className="font-serif text-[40px] text-gold">{s.n}</div>
              <div className="font-semibold">{s.title}</div>
              <div className="text-[15px] leading-normal text-muted">{s.text}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Experiences by tier, from Prestige down to Brut */}
      <section id="tiers" className="mx-auto max-w-[1240px] px-8 py-22">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
          <h2 className="m-0 font-serif text-[40px] leading-[1.05] font-medium md:text-[52px]">Four levels of luxury</h2>
          <p className="m-0 max-w-[380px] leading-normal text-muted">
            Real experiences with a booked date. Four gold dots is our highest level, one is classic luxury. Price per person for 10 friends.
          </p>
        </div>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(250px,1fr))] gap-5">
          {experiences.map((t) => {
            const st = tierStyles[t.style];
            return (
              <div key={t.tier} className={`flex flex-col ${st.box}`}>
                <ItemPhoto slug={t.slug} label={t.title} className="h-[190px]" />
                <div className="flex grow flex-col gap-3.5 p-7">
                <div className={`text-xs ${st.label}`}>
                  <TierBadge tier={t.tier} />
                </div>
                <div className="font-serif text-[30px] leading-[1.1]">{t.title}</div>
                <div className={`grow text-sm leading-normal ${st.body}`}>{t.text}</div>
                <div className={`flex justify-between border-t pt-3.5 text-sm ${st.rule}`}>
                  <span>{t.total}</span>
                  <span className={st.each}>{t.each}</span>
                </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Premium products */}
      <section id="products" className="border-t border-line">
        <div className="mx-auto max-w-[1240px] px-8 py-22">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
            <h2 className="m-0 font-serif text-[40px] leading-[1.05] font-medium md:text-[52px]">Gifts to keep</h2>
            <p className="m-0 max-w-[380px] leading-normal text-muted">
              Premium pieces from trusted houses. Delivered wrapped, with every friend&apos;s name on the card. Price per person for 10 friends.
            </p>
          </div>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(250px,1fr))] gap-5">
            {products.map((p) => (
              <div key={p.title} className="flex flex-col border border-line bg-white">
                <ItemPhoto slug={p.slug} label={p.title} className="h-[190px]" />
                <div className="flex grow flex-col gap-2 p-5">
                  <div className="text-xs font-semibold text-gold">
                    <TierBadge tier={p.tier} />
                  </div>
                  <div className="font-serif text-[26px] leading-[1.1]">{p.title}</div>
                  <div className="grow text-sm leading-normal text-muted">{p.text}</div>
                  <div className="flex justify-between border-t border-line pt-3 text-sm">
                    <span>{p.total}</span>
                    <span className="font-semibold text-forest">{p.each}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AI quiz (OpenAI) */}
      <section className="bg-forest text-ivory">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-10 px-8 py-18">
          <div className="flex flex-[1_1_420px] flex-col gap-3.5">
            <h2 className="m-0 font-serif text-[44px] font-medium">Not sure what to give?</h2>
            <p className="m-0 text-[17px] leading-[1.55] text-[#D3DDD6]">
              Answer a few questions about the birthday person. Our AI suggests the gift that fits the group&apos;s budget.
            </p>
          </div>
          <Link href="/quiz" className="rounded-full bg-ivory px-[30px] py-[18px] font-medium text-forest no-underline hover:bg-white">Take the 1-minute quiz</Link>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
