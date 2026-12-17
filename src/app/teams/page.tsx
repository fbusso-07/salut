import Link from "next/link";
import { Suspense } from "react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import Loading from "@/components/Loading";
import PhotoBox from "@/components/PhotoBox";
import Catalog from "@/app/gifts/Catalog";

export const metadata = {
  title: "For teams & offices — Salut",
  description: "Farewells, promotions, babies and retirements: the office collection, made beautiful. One link, everyone chips in, a real date to remember.",
};

// The most common group gift in the world is the office collection. Same Salut flow, team words.
const PHOTO = "https://images.pexels.com/photos/10071288/pexels-photo-10071288.jpeg"; // Pexels, free license

const moments = ["Farewells", "Retirements", "Promotions", "New babies", "Weddings", "Work anniversaries"];

const steps = [
  { n: "I", title: "Pick the gift", text: "A real experience they'll remember, not another mug. The concierge can suggest three." },
  { n: "II", title: "Drop one link in the team chat", text: "Slack, Teams, email or WhatsApp. Everyone pays their part in one tap, no account. Amounts stay private." },
  { n: "III", title: "They pick the date", text: "On the day, your colleague opens a page with every name and note. They pick the date." },
];

export default function TeamsPage() {
  return (
    <div className="min-h-screen bg-ivory text-ink">
      <SiteHeader />
      <main>
        <section className="section-wrap grid grid-cols-1 items-center gap-10 pt-10 pb-16 md:pt-16 lg:grid-cols-2 lg:gap-16 lg:pb-24">
          <div className="flex flex-col gap-6">
            <div className="label-caps text-gold">For teams &amp; offices</div>
            <h1 className="m-0 font-serif text-[44px] leading-[1.02] font-medium md:text-[72px]">
              The office collection, <em className="text-forest">made beautiful.</em>
            </h1>
            <p className="m-0 max-w-[480px] text-[17px] leading-relaxed text-muted">
              No more envelope going desk to desk. One link, everyone chips in what they like, and the team gives one gift that feels like a lot.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link href="/gifts?occasion=team" className="btn-primary">Start a team gift</Link>
              <Link href="/quiz" className="btn-outline">Ask the concierge</Link>
            </div>
            <ul className="m-0 flex list-none flex-wrap gap-2 p-0 pt-2">
              {moments.map((m) => (
                <li key={m} className="rounded-full border border-line px-3.5 py-1.5 text-[13px] text-muted">{m}</li>
              ))}
            </ul>
          </div>
          <div className="relative h-[380px] overflow-hidden rounded-[28px] md:h-[520px]">
            <PhotoBox src={PHOTO} label="Colleagues toasting together" className="h-full" priority sizes="(min-width: 1024px) 50vw, 100vw" />
          </div>
        </section>

        <section className="bg-forest text-ivory">
          <div className="section-wrap section-pad">
            <h2 className="m-0 mb-12 max-w-[640px] font-serif text-[38px] leading-[1.05] font-medium md:text-[54px]">Three steps. Nobody passes an envelope.</h2>
            <ol className="m-0 grid list-none grid-cols-1 gap-10 p-0 md:grid-cols-3">
              {steps.map((s) => (
                <li key={s.n} className="flex flex-col gap-3 border-t border-ivory/25 pt-6">
                  <span className="font-serif text-[30px] leading-none text-gold-light">{s.n}</span>
                  <span className="font-serif text-[26px] leading-[1.1]">{s.title}</span>
                  <span className="text-[15px] leading-relaxed text-ivory/75">{s.text}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="section-wrap section-pad">
          <div className="mb-8 flex flex-col gap-3">
            <div className="label-caps text-gold">Team favourites</div>
            <h2 className="m-0 font-serif text-[38px] leading-[1.05] font-medium md:text-[52px]">Gifts teams give together</h2>
          </div>
          <Suspense fallback={<Loading variant="grid" label="Loading the gifts" />}>
            <Catalog filters={{ occasion: "team" }} showFilters={false} />
          </Suspense>
          <p className="mt-14 mb-0 text-center text-[15px] text-muted">
            Paying with a company card or need an invoice? <a href="mailto:hello@maisonsalut.com?subject=Team%20gift" className="text-ink underline decoration-line underline-offset-4">Write to us</a>.
          </p>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
