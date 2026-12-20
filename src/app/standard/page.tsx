import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "The Salut Standard — Salut",
  description: "Why every gift on Salut is luxury: private moments, all-inclusive prices, reviewed venues and keepsakes made to last.",
};

// The rules every gift must pass before it's listed. Keep them true: only promise what the app actually does.
const experiences = [
  { n: "I", title: "Private, never crowded", text: "Your table, your guide, your time. We don't list group tours or anything where the person you're celebrating is one of fifty." },
  { n: "II", title: "One price, everything in", text: "The price on the page is what they live on the day: the wines, the extras and the booking are listed and included." },
  { n: "III", title: "Reviewed before it's listed", text: "A venue joins Salut only after we review it, and every booking is followed up by us. Venues apply; we choose." },
  { n: "IV", title: "Their date, not ours", text: "The person you're celebrating picks the day. If plans change, they can change the gift at the same venue." },
];

const keepsakes = [
  { n: "I", title: "Made to last", text: "Handmade or from a house with a name, with the materials stated: leather, sterling silver, cashmere, crystal." },
  { n: "II", title: "Nothing generic", text: "No gift cards, nothing you'd find at the mall. Each piece is chosen to be kept for years." },
  { n: "III", title: "To their door", text: "Delivered across the US or Argentina, so the group never has to handle a package." },
];

const no = ["Gift cards", "Crowded group tours", "Hidden extras on the day", "Mass-market products", "Fake or paid reviews"];

export default function StandardPage() {
  return (
    <div className="min-h-screen bg-ivory text-ink">
      <SiteHeader />

      <main>
        <section className="section-wrap pt-16 pb-14 text-center md:pt-28 md:pb-20">
          <div className="label-caps text-gold">The Salut Standard</div>
          <h1 className="mx-auto mt-6 mb-0 max-w-[860px] font-serif text-[44px] leading-[1.05] font-medium md:text-[76px]">
            Only gifts worth a toast.
          </h1>
          <p className="mx-auto mt-6 mb-0 max-w-[580px] text-[17px] leading-relaxed text-muted md:text-[19px]">
            Every experience and every piece on Salut passes the same rules before it&apos;s listed. Luxury in quality, accessible because friends give it together.
          </p>
        </section>

        <section className="border-t border-line">
          <div className="section-wrap section-pad">
            <div className="mb-12 flex flex-col gap-4 md:mb-16">
              <div className="label-caps text-gold">Experiences</div>
              <h2 className="m-0 max-w-[640px] font-serif text-[36px] leading-[1.05] font-medium md:text-[52px]">A real place, a real day.</h2>
            </div>
            <ol className="m-0 grid list-none grid-cols-1 gap-12 p-0 sm:grid-cols-2 lg:grid-cols-4 lg:gap-10">
              {experiences.map((s) => (
                <li key={s.title} className="flex flex-col gap-4 border-t border-ink pt-6">
                  <span className="font-serif text-[34px] leading-none text-gold">{s.n}</span>
                  <h3 className="m-0 font-serif text-[26px] leading-[1.1] font-medium">{s.title}</h3>
                  <p className="m-0 text-[15px] leading-relaxed text-muted">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="bg-forest text-ivory">
          <div className="section-wrap section-pad">
            <div className="mb-12 flex flex-col gap-4 md:mb-16">
              <div className="label-caps text-gold-light">To keep</div>
              <h2 className="m-0 max-w-[640px] font-serif text-[36px] leading-[1.05] font-medium md:text-[52px]">A piece they&apos;ll keep for years.</h2>
            </div>
            <ol className="m-0 grid list-none grid-cols-1 gap-12 p-0 md:grid-cols-3 lg:gap-10">
              {keepsakes.map((s) => (
                <li key={s.title} className="flex flex-col gap-4 border-t border-forest-2 pt-6">
                  <span className="font-serif text-[34px] leading-none text-gold-light">{s.n}</span>
                  <h3 className="m-0 font-serif text-[26px] leading-[1.1] font-medium">{s.title}</h3>
                  <p className="m-0 text-[15px] leading-relaxed text-sand/80">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="reveal section-wrap section-pad grid grid-cols-1 gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
          <div className="flex flex-col gap-4">
            <div className="label-caps text-gold">What we say no to</div>
            <h2 className="m-0 font-serif text-[36px] leading-[1.05] font-medium md:text-[52px]">Saying no is the point.</h2>
          </div>
          <ul className="m-0 list-none border-t border-line p-0">
            {no.map((x) => (
              <li key={x} className="flex items-center gap-4 border-b border-line py-5 font-serif text-[22px] md:text-[24px]">
                <span aria-hidden="true" className="font-sans text-lg text-gold">✕</span>
                {x}
              </li>
            ))}
          </ul>
        </section>

        <section className="reveal border-t border-line bg-sand">
          <div className="section-wrap section-pad flex flex-col items-center gap-8 text-center">
            <h2 className="m-0 max-w-[720px] font-serif text-[40px] leading-[1.05] font-medium md:text-[60px]">See what made the cut.</h2>
            <div className="flex flex-wrap justify-center gap-4">
              <Link href="/gifts" className="btn-primary">Browse the gifts</Link>
              <Link href="/how-it-works#guarantee" className="btn-outline">The Salut Guarantee</Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
