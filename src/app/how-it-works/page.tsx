import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import PhotoBox from "@/components/PhotoBox";

export const metadata: Metadata = {
  title: "How it works — Salut",
  description: "Pick the gift, share one link, Salut sends the surprise. Backed by the Salut Guarantee.",
};

const steps = [
  { n: "01", title: "Pick the gift", text: "A real experience with a real date, or a premium piece to keep. Not sure? Our concierge suggests the one that fits the group." },
  { n: "02", title: "Share one link", text: "Friends open it, pay their part and vote for their favorite option. No account, no app, no chasing anyone for money." },
  { n: "03", title: "Salut sends the surprise", text: "The person you're celebrating gets a beautiful gift page and a code by email. Only they can claim it." },
  { n: "04", title: "Book and enjoy", text: "For an experience, they pick a date and get a PDF ticket to show at the door with their ID. A piece to keep is delivered to them." },
];

const guarantee = [
  { title: "Money back if it doesn't happen", text: "If the group doesn't reach the goal or the venue can't honor the gift, everyone is refunded in full." },
  { title: "Amounts stay private", text: "Each friend's contribution is visible only to the organizer. The person you're celebrating sees the gift, never the numbers." },
  { title: "Nothing is wasted", text: "If the group gives more than the gift costs, the extra becomes credit at the same venue, for the person you're celebrating to enjoy." },
];

const safety = [
  { title: "A secret link", text: "Each group gift has its own private link. Only people the organizer shares it with can see it." },
  { title: "A code by email", text: "The person you're celebrating claims the gift with a code sent to their own inbox, so no one else can take it." },
  { title: "A one-time code at the venue", text: "The ticket carries a single-use code the venue checks at the door, along with an ID." },
];

const faq = [
  { q: "Do my friends need an account to chip in?", a: "No. They open the link, choose how much to give, pay by card, Apple Pay or Google Pay, and leave a message. That's all." },
  { q: "How much does each person pay?", a: "Whatever they choose. The page shows a suggested amount per person, but every contribution counts towards the goal." },
  { q: "What happens if we don't reach the goal?", a: "The Salut Guarantee applies: if the gift doesn't happen, everyone gets their money back." },
  { q: "Can the person we're celebrating see how much I gave?", a: "No. Amounts are private. Only the organizer sees who gave what; the person you're celebrating sees the gift and your messages." },
  { q: "How does the person we're celebrating receive the gift?", a: "We email them a code and a link to their gift page. Once they claim it, they book a date and receive a PDF ticket." },
  { q: "What if we raise more than the gift costs?", a: "The extra becomes credit at the same venue, so the person you're celebrating can add something special on the day." },
  { q: "Can we choose between several options?", a: "Yes. The organizer can add a few options and friends vote for their favorite while they chip in." },
  { q: "Which currency do you use?", a: "All prices are in US dollars. Payments are handled securely by Stripe." },
];

export default function HowItWorks() {
  return (
    <div className="min-h-screen bg-ivory text-ink">
      <SiteHeader />

      <main>
        {/* Hero */}
        <section className="section-wrap pt-16 pb-16 text-center md:pt-28 md:pb-24">
          <div className="label-caps text-gold">How it works</div>
          <h1 className="mx-auto mt-6 mb-0 max-w-[860px] font-serif text-[44px] leading-[1.05] font-medium md:text-[76px]">
            One link. Many friends. One unforgettable gift.
          </h1>
          <p className="mx-auto mt-6 mb-0 max-w-[560px] text-[17px] leading-relaxed text-muted md:text-[19px]">
            Salut gathers the group, collects every contribution and delivers the surprise. You only choose the gift.
          </p>
        </section>

        {/* One warm photo so the page isn't only words */}
        <div className="section-wrap pb-16 md:pb-24">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[28px] bg-sand md:aspect-[21/9]">
            <PhotoBox
              src="https://images.pexels.com/photos/10071288/pexels-photo-10071288.jpeg"
              label="Friends toasting by candlelight"
              className="absolute inset-0 h-full"
              sizes="(min-width: 1240px) 1180px, 100vw"
            />
          </div>
        </div>

        {/* Steps */}
        <section className="border-t border-line">
          <ol className="section-wrap section-pad m-0 grid list-none grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-4 lg:gap-10">
            {steps.map((s) => (
              <li key={s.n} className="flex flex-col gap-4 border-t border-ink pt-6">
                <span className="font-serif text-[40px] leading-none text-gold">{s.n}</span>
                <h2 className="m-0 font-serif text-[28px] leading-[1.1] font-medium">{s.title}</h2>
                <p className="m-0 text-[15px] leading-relaxed text-muted">{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Guarantee */}
        <section id="guarantee" className="bg-forest text-ivory">
          <div className="section-wrap section-pad">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
              <div className="flex flex-col gap-5">
                <div className="label-caps text-gold-light">The Salut Guarantee</div>
                <h2 className="m-0 font-serif text-[40px] leading-[1.05] font-medium md:text-[56px]">
                  If the gift doesn&apos;t happen, everyone gets their money back.
                </h2>
              </div>
              <div className="flex flex-col">
                {guarantee.map((g) => (
                  <div key={g.title} className="border-t border-forest-2 py-7 first:border-t-0 first:pt-0 lg:first:pt-2">
                    <h3 className="m-0 font-serif text-[26px] font-medium">{g.title}</h3>
                    <p className="mt-2 mb-0 text-[15px] leading-relaxed text-sand/80">{g.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Safety */}
        <section id="safety" className="reveal section-wrap section-pad">
          <div className="mb-12 flex flex-col gap-4 md:mb-16">
            <div className="label-caps text-gold">Safety</div>
            <h2 className="m-0 max-w-[640px] font-serif text-[36px] leading-[1.05] font-medium md:text-[52px]">
              Only the right person can enjoy the gift.
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
            {safety.map((s) => (
              <div key={s.title} className="flex flex-col gap-3 border-t border-line pt-6">
                <h3 className="m-0 font-serif text-[26px] font-medium">{s.title}</h3>
                <p className="m-0 text-[15px] leading-relaxed text-muted">{s.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="reveal border-t border-line bg-sand">
          <div className="section-wrap section-pad grid grid-cols-1 gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
            <div className="flex flex-col gap-4">
              <div className="label-caps text-gold">FAQ</div>
              <h2 className="m-0 font-serif text-[36px] leading-[1.05] font-medium md:text-[52px]">Questions, answered.</h2>
              <p className="m-0 text-[15px] leading-relaxed text-muted">
                Something else? <Link href="/contact" className="text-ink">Write to us</Link>.
              </p>
            </div>
            <div className="border-t border-line">
              {faq.map((f) => (
                <details key={f.q} className="group border-b border-line">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 font-serif text-[22px] leading-snug md:text-[24px] [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <span aria-hidden="true" className="shrink-0 font-sans text-xl font-light text-gold transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-0 mb-6 max-w-[620px] text-[15px] leading-relaxed text-muted">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="reveal section-wrap section-pad flex flex-col items-center gap-8 text-center">
          <h2 className="m-0 max-w-[720px] font-serif text-[40px] leading-[1.05] font-medium md:text-[60px]">Ready to give something unforgettable?</h2>
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/gifts" className="btn-primary">Browse the gifts</Link>
            <Link href="/quiz" className="btn-outline">Ask the concierge</Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
