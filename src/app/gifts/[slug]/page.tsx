import Link from "next/link";
import { Suspense } from "react";
import Loading from "@/components/Loading";
import { notFound } from "next/navigation";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import PhotoBox from "@/components/PhotoBox";
import TierBadge from "@/components/TierBadge";
import WishlistHeartSlot from "@/components/social/WishlistHeartSlot";
import { createClient } from "@/lib/supabase/server";
import { COUNTRY_LABEL, ITEM_SELECT, canChoosePeople, formatUSD, peopleLabel, perPerson, type CatalogItem } from "@/lib/catalog";

// Detail page of one gift: photo, what's included, all-inclusive price and price per person.

async function getItem(slug: string) {
  const supabase = await createClient();
  const { data } = await supabase.from("catalog_items").select(ITEM_SELECT).eq("slug", slug).eq("active", true).maybeSingle();
  return data as unknown as CatalogItem | null;
}

export async function generateMetadata(props: PageProps<"/gifts/[slug]">) {
  const item = await getItem((await props.params).slug);
  return { title: item ? `${item.title} — Salut` : "Salut" };
}

export default function GiftDetail(props: PageProps<"/gifts/[slug]">) {
  return (
    <div className="min-h-screen bg-ivory text-ink">
      <SiteHeader />
      <main className="mx-auto w-full max-w-[1240px] px-8 pt-4 pb-20">
        <Link href="/gifts" className="text-sm text-muted no-underline hover:text-ink">← All gifts</Link>
        <Suspense fallback={<Loading label="Loading…" />}>
          <Detail params={props.params} />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}

async function Detail({ params }: { params: PageProps<"/gifts/[slug]">["params"] }) {
  const item = await getItem((await params).slug);
  if (!item) notFound();

  const flexible = canChoosePeople(item);
  const forWhom =
    item.kind !== "experience"
      ? "Delivered gift-wrapped"
      : flexible
        ? `Priced for ${peopleLabel(item.guests)} · choose ${item.min_guests}–${item.max_guests} · ${formatUSD(item.price_per_person_cents!)} per extra person`
        : `For ${peopleLabel(item.guests)}`;

  return (
        <div className="mt-6 flex flex-wrap gap-14">
          <div className="min-w-0 flex-[1_1_460px]">
            <PhotoBox src={item.photo_url} label={item.title} className="h-[420px] md:h-[520px]" />
          </div>
          <div className="flex min-w-0 flex-[1_1_380px] flex-col gap-5">
            <div className="flex flex-col gap-1.5 text-xs font-semibold text-gold">
              <TierBadge tier={item.tier} />
              <span className="tracking-[0.2em] text-muted">{item.city.toUpperCase()}, {COUNTRY_LABEL[item.country].toUpperCase()}</span>
            </div>
            <div className="flex items-start justify-between gap-4">
              <h1 className="m-0 font-serif text-[44px] leading-[1.05] font-medium md:text-[56px]">{item.title}</h1>
              <Suspense fallback={<span className="mt-2 h-11 w-11 shrink-0 rounded-full border border-line" aria-hidden="true" />}>
                <span className="mt-2 shrink-0"><WishlistHeartSlot itemId={item.id} title={item.title} /></span>
              </Suspense>
            </div>
            <p className="m-0 text-[17px] leading-[1.55] text-muted">{item.description}</p>

            <ul className="m-0 flex list-none flex-col gap-2 border-y border-line p-0 py-5">
              {item.includes.map((line) => (
                <li key={line} className="flex gap-3 text-[15px]">
                  <span className="text-gold" aria-hidden="true">—</span>
                  {line}
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="font-serif text-[36px] leading-none">{formatUSD(item.price_cents)}</div>
                <div className="mt-1 text-sm text-muted">All-inclusive · {forWhom}</div>
              </div>
              <div className="text-right">
                <div className="text-[22px] font-semibold text-forest">{perPerson(item.price_cents)} each</div>
                <div className="text-sm text-muted">if 10 friends chip in</div>
              </div>
            </div>

            <Link
              href={`/start?item=${item.slug}`}
              className="mt-2 rounded-full bg-forest px-[30px] py-[18px] text-center font-medium text-ivory no-underline hover:bg-ink"
            >
              Start a group gift
            </Link>

            {item.venues && (
              <p className="m-0 text-sm text-muted">
                By <b className="text-ink">{item.venues.name}</b>
                {item.venues.verified && " · Verified by Salut"}
              </p>
            )}
          </div>
        </div>
  );
}
