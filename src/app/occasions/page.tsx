import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import ItemPhoto from "@/components/ItemPhoto";
import { OCCASIONS } from "@/lib/catalog";

export const metadata = { title: "Occasions — Salut", description: "Group gifts for birthdays, weddings, anniversaries, farewells, baby showers and thank-yous." };

// One photo per occasion, from a gift that fits it (photos come from the catalog)
const COVER: Record<string, string> = {
  birthday: "spa-day-for-two-nyc",
  wedding: "sunset-balloon-and-dinner-for-two",
  anniversary: "couples-massage-suite-nyc",
  farewell: "malbec-tasting-palermo",
  baby: "spa-morning-for-one-nyc",
  thanks: "champagne-and-crystal-set",
  team: "mendoza-winery-day",
};

export default function OccasionsPage() {
  return (
    <div className="min-h-screen bg-ivory text-ink">
      <SiteHeader />
      <main className="section-wrap pt-10 pb-20 md:pt-16 md:pb-28">
        <div className="mb-10 flex max-w-[720px] flex-col gap-5 md:mb-14">
          <div className="label-caps text-gold">Occasions</div>
          <h1 className="m-0 font-serif text-[44px] leading-[1.02] font-medium md:text-[72px]">What are you celebrating?</h1>
          <p className="m-0 max-w-[540px] text-[16px] leading-relaxed text-muted md:text-[17px]">The moments people give together for. Pick one and see the gifts that fit it.</p>
        </div>
        <div className="grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">
          {OCCASIONS.map((o, i) => (
            <Link
              key={o.id}
              href={o.id === "team" ? "/teams" : `/occasions/${o.id}`}
              className={`zoom-slow group relative block overflow-hidden rounded-2xl bg-sand text-ivory no-underline ${i === 0 ? "col-span-2 row-span-2 aspect-square lg:aspect-auto" : "aspect-[4/5]"}`}
            >
              <ItemPhoto slug={COVER[o.id]} label={o.label} className="absolute inset-0 h-full" loading={i < 3 ? undefined : "lazy"} sizes={i === 0 ? "(min-width: 1024px) 50vw, 100vw" : "(min-width: 1024px) 25vw, 50vw"} />
              <div aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-ink/80 via-ink/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 flex flex-col gap-1 p-5 md:p-6">
                <span className={`font-serif leading-[1.05] ${i === 0 ? "text-[34px] md:text-[48px]" : "text-[24px] md:text-[30px]"}`}>{o.label}</span>
                {i === 0 && <span className="max-w-[420px] text-[14px] text-ivory/85">{o.text}</span>}
              </div>
            </Link>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
