import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import ItemPhoto from "@/components/ItemPhoto";

export const metadata: Metadata = {
  title: "For venues — Salut",
  description: "List your experience on Salut and become the gift groups chip in for. Free tools, guaranteed payment, pay only per gift sold.",
};

const APPLY = "/venues/apply";

const benefits = [
  { title: "New customers, in groups", text: "Each gift is paid for by a whole group of friends, and brings people who may never have found you on their own." },
  { title: "Free tools, forever", text: "Your listing, your bookings list and the code check at the door cost nothing. No subscription, no setup fee." },
  { title: "Pay only when you sell", text: "15% per experience sold, 12% per product. Nothing else, ever." },
  { title: "Guaranteed payment", text: "The group pays in full before the gift is sent, so every booking you receive is already paid for." },
  { title: "Know what people want", text: "Our AI concierge hears what groups are looking for. See the requests that match your venue and shape your offer around them." },
];

const steps = [
  { n: "01", title: "Publish", text: "Describe your experience, add photos and set the price. We review it and it goes live in the catalog." },
  { n: "02", title: "Receive the booking", text: "When a group gift is complete, the guest picks a date. It appears in your venue panel with a booking number." },
  { n: "03", title: "Check the code at the door", text: "The guest shows their ticket and ID. Enter the one-time code in the panel and the visit is marked as used." },
];

export default function Venues() {
  return (
    <div className="min-h-screen bg-ivory text-ink">
      <SiteHeader />

      <main>
        {/* Hero */}
        <section className="section-wrap grid grid-cols-1 items-center gap-12 pt-14 pb-16 md:pt-24 md:pb-24 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          <div className="flex min-w-0 flex-col gap-6">
            <div className="label-caps text-gold">For venues</div>
            <h1 className="m-0 font-serif text-[46px] leading-[1.02] font-medium md:text-[76px]">
              Be the gift everyone chips in for.
            </h1>
            <p className="m-0 max-w-[500px] text-[17px] leading-relaxed text-muted md:text-[19px]">
              Restaurants, spas, ateliers and experiences: Salut brings you groups of friends who have already paid for a gift at your place.
            </p>
            <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:flex-wrap sm:gap-4">
              <Link href={APPLY} className="btn-primary">Apply to list your venue</Link>
              <Link href="/venue" className="btn-outline">Open the venue panel</Link>
            </div>
          </div>
          <ItemPhoto slug="tasting-menu-for-two-nyc" label="Chef's table, set for two" className="h-[360px] min-w-0 md:h-[520px]" />
        </section>

        {/* Benefits */}
        <section className="border-t border-line bg-sand">
          <div className="section-wrap section-pad">
            <div className="mb-12 flex flex-col gap-4 md:mb-16">
              <div className="label-caps text-gold">Why Salut</div>
              <h2 className="m-0 max-w-[680px] font-serif text-[36px] leading-[1.05] font-medium md:text-[52px]">
                A new kind of customer, at no cost to start.
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {benefits.map((b) => (
                <div key={b.title} className="flex flex-col gap-3 border-t border-line pt-6">
                  <h3 className="m-0 font-serif text-[26px] leading-[1.1] font-medium">{b.title}</h3>
                  <p className="m-0 text-[15px] leading-relaxed text-muted">{b.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How it works for venues */}
        <section className="reveal section-wrap section-pad">
          <div className="mb-12 flex flex-col gap-4 md:mb-16">
            <div className="label-caps text-gold">How it works</div>
            <h2 className="m-0 font-serif text-[36px] leading-[1.05] font-medium md:text-[52px]">Three steps, no paperwork.</h2>
          </div>
          <ol className="m-0 grid list-none grid-cols-1 gap-12 p-0 md:grid-cols-3 md:gap-10">
            {steps.map((s) => (
              <li key={s.n} className="flex flex-col gap-4 border-t border-ink pt-6">
                <span className="font-serif text-[40px] leading-none text-gold">{s.n}</span>
                <h3 className="m-0 font-serif text-[28px] leading-[1.1] font-medium">{s.title}</h3>
                <p className="m-0 text-[15px] leading-relaxed text-muted">{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Two ways to join */}
        <section className="reveal border-t border-line bg-sand">
          <div className="section-wrap section-pad">
            <div className="mb-12 flex flex-col gap-4 md:mb-16">
              <div className="label-caps text-gold">Joining Salut</div>
              <h2 className="m-0 font-serif text-[36px] leading-[1.05] font-medium md:text-[52px]">Two ways in.</h2>
            </div>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div className="flex flex-col gap-4 bg-white p-7 md:p-10">
                <span className="label-caps text-gold">You found us</span>
                <h3 className="m-0 font-serif text-[30px] leading-[1.1] font-medium">Apply in two minutes</h3>
                <p className="m-0 text-[15px] leading-relaxed text-muted">Tell us about your venue. We review every application by hand and reply by email. Once approved, your panel is ready.</p>
                <Link href={APPLY} className="btn-primary mt-2 w-fit">Apply to list your venue</Link>
              </div>
              <div className="flex flex-col gap-4 bg-forest p-7 text-ivory md:p-10">
                <span className="label-caps text-gold-light">We found you</span>
                <h3 className="m-0 font-serif text-[30px] leading-[1.1] font-medium">Got an invite?</h3>
                <p className="m-0 text-[15px] leading-relaxed text-ivory/80">We invite venues guests keep asking for. Your personal link opens your panel with one tap on Google. No forms.</p>
                <p className="m-0 text-[14px] text-ivory/70">Open the link we sent you on WhatsApp or by email.</p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="reveal bg-forest text-ivory">
          <div className="section-wrap section-pad flex flex-col items-center gap-8 text-center">
            <h2 className="m-0 max-w-[760px] font-serif text-[40px] leading-[1.05] font-medium md:text-[60px]">
              Your venue, on the most generous wish lists in town.
            </h2>
            <div className="flex flex-wrap justify-center gap-4">
              <Link href="/venue" className="inline-flex items-center justify-center rounded-full bg-ivory px-[30px] py-4 text-[15px] font-medium tracking-[0.02em] text-forest no-underline transition-colors hover:bg-white">Open the venue panel</Link>
              <Link href={APPLY} className="inline-flex items-center justify-center rounded-full border border-ivory px-[29px] py-[15px] text-[15px] font-medium tracking-[0.02em] text-ivory no-underline transition-colors hover:bg-ivory hover:text-forest">Apply to list your venue</Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
