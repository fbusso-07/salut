import { Suspense } from "react";
import { notFound } from "next/navigation";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import PhotoBox from "@/components/PhotoBox";
import TierBadge from "@/components/TierBadge";
import ProgressBar from "@/components/ProgressBar";
import { formatUSD } from "@/lib/catalog";
import { amountChips } from "@/lib/gifts";
import { formatDeadline, getGiftBySlug } from "@/lib/giftData";

// Screen 7: the page friends open from WhatsApp. No account needed.

export const metadata = { title: "A group gift on Salut" };

export default function GiftPage(props: PageProps<"/g/[slug]">) {
  return (
    <div className="min-h-screen bg-ivory text-ink">
      <SiteHeader />
      <main className="mx-auto w-full max-w-[720px] px-6 pt-2 pb-20">
        <Suspense fallback={<p className="text-muted">Loading the gift…</p>}>
          <GiftView params={props.params} />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}

async function GiftView({ params }: { params: PageProps<"/g/[slug]">["params"] }) {
  const data = await getGiftBySlug((await params).slug);
  if (!data) notFound();
  const { gift, raised, paidCount } = data;
  const voting = gift.gift_options.length > 1;
  const chips = amountChips(gift.goal_cents, gift.expected_people);
  const main = gift.gift_options[0]?.catalog_items;

  return (
    <div className="flex flex-col gap-7">
      <header className="flex flex-col gap-3 text-center">
        <div className="text-xs font-semibold tracking-[0.24em] text-gold">
          {(gift.occasion ?? "A GIFT").toUpperCase()} · {gift.mode === "all_together" ? "WE ALL GO TOGETHER" : `FOR ${gift.recipient_name.toUpperCase()}`}
        </div>
        <h1 className="m-0 font-serif text-[40px] leading-[1.05] font-medium md:text-[52px]">
          {gift.mode === "all_together" ? `Let's celebrate ${gift.recipient_name} together` : `Let's give ${gift.recipient_name} something unforgettable`}
        </h1>
        <p className="m-0 text-muted">Collecting until {formatDeadline(gift.deadline)}.</p>
      </header>

      {voting ? (
        <section className="flex flex-col gap-3">
          <h2 className="m-0 text-center text-sm font-semibold tracking-[0.16em] text-muted">VOTE FOR YOUR FAVORITE WHEN YOU PAY</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {gift.gift_options.map((o) => (
              <div key={o.id} className="flex flex-col border border-line bg-white">
                <PhotoBox src={o.catalog_items.photo_url} label={o.catalog_items.title} className="h-[160px]" />
                <div className="flex flex-col gap-1 p-4">
                  <div className="text-xs font-semibold text-gold"><TierBadge tier={o.catalog_items.tier} withTagline={false} /></div>
                  <div className="font-serif text-[22px] leading-tight">{o.catalog_items.title}</div>
                  <div className="text-sm text-muted">{o.catalog_items.city}</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : (
        main && (
          <section className="flex flex-col border border-line bg-white">
            <PhotoBox src={main.photo_url} label={main.title} className="h-[260px] md:h-[320px]" />
            <div className="flex flex-col gap-2 p-5">
              <div className="text-xs font-semibold text-gold"><TierBadge tier={main.tier} /></div>
              <div className="font-serif text-[30px] leading-tight">{main.title}</div>
              <p className="m-0 text-muted">{main.description}</p>
            </div>
          </section>
        )
      )}

      <ProgressBar raised={raised} goal={gift.goal_cents} paidCount={paidCount} people={gift.expected_people} />

      <section className="flex flex-col gap-4 border border-line bg-white p-5">
        <div className="font-medium">Chip in</div>
        <div className="flex flex-wrap gap-2">
          {chips.map((c, i) => (
            <span key={c} className={`rounded-full border px-5 py-3 text-sm ${i === 0 ? "border-forest bg-forest text-ivory" : "border-line"}`}>
              {formatUSD(c)}{i === 0 && " · suggested"}
            </span>
          ))}
          <span className="rounded-full border border-line px-5 py-3 text-sm">Other amount</span>
        </div>
        {/* Stripe payment arrives in step 5 */}
        <span className="rounded-full bg-forest px-[30px] py-[18px] text-center font-medium text-ivory opacity-60">Pay my part · opens soon</span>
        <p className="m-0 text-center text-xs text-muted">
          Your amount is private: only the organizer sees who gave what. <b className="text-ink">Salut Guarantee:</b> if the gift doesn&apos;t happen, everyone gets their money back.
        </p>
      </section>
    </div>
  );
}
