import type { Metadata } from "next";
import { Suspense } from "react";
import Loading from "@/components/Loading";
import { notFound } from "next/navigation";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import PhotoBox from "@/components/PhotoBox";
import TierBadge from "@/components/TierBadge";
import { amountChips, maskEmail, minContributionCents } from "@/lib/gifts";
import { formatUSD } from "@/lib/catalog";
import PayForm from "./PayForm";
import PayGate from "./PayGate";
import PaySheet from "./PaySheet";
import AnimatedProgress from "@/components/AnimatedProgress";
import Link from "next/link";
import ContactCheck from "./ContactCheck";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { formatDeadline, getGiftBySlug } from "@/lib/giftData";

// Screen 7: the page friends open from WhatsApp. No account needed.

// Link preview when the organizer shares on WhatsApp: the gift's photo, who it's for, and the call to action.
export async function generateMetadata({ params }: PageProps<"/g/[slug]">): Promise<Metadata> {
  const data = await getGiftBySlug((await params).slug);
  if (!data) return { title: "A group gift on Salut" };
  const main = data.gift.gift_options[0]?.catalog_items;
  const title = `Join ${data.gift.recipient_name}'s group gift on Salut`;
  const description = `${main?.title ?? "A special gift"}. Chip in what you want in one tap, no account needed.`;
  return {
    title,
    description,
    robots: { index: false },
    openGraph: { title, description, ...(main?.photo_url ? { images: [{ url: main.photo_url }] } : {}) },
  };
}

export default function GiftPage(props: PageProps<"/g/[slug]">) {
  // Phone: room at the bottom for the sticky "Chip in" bar when it is shown (PaySheet marks it with data-pay-bar)
  return (
    <div className="min-h-screen bg-ivory text-ink max-lg:has-[[data-pay-bar]]:pb-[76px]">
      <SiteHeader />
      <main className="mx-auto w-full max-w-[720px] px-6 pt-2 pb-20">
        <Suspense fallback={<Loading label="Loading the gift…" />}>
          <GiftView params={props.params} searchParams={props.searchParams} />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}

async function GiftView({ params, searchParams }: { params: PageProps<"/g/[slug]">["params"]; searchParams: PageProps<"/g/[slug]">["searchParams"] }) {
  const data = await getGiftBySlug((await params).slug);
  const paidParam = (await searchParams).paid;
  if (!data) notFound();
  const { gift, raised, paidCount } = data;
  const voting = gift.gift_options.length > 1;
  const chips = amountChips(gift.goal_cents, gift.expected_people);
  const main = gift.gift_options[0]?.catalog_items;
  const minCents = minContributionCents(gift.goal_cents, gift.expected_people);

  // Back from Stripe with ?paid=<payment id>: show that person their own confirmation.
  // Only someone who has that long id (the payer) sees their name and amount.
  const { data: contact } = await createAdminClient().from("group_gifts").select("recipient_email").eq("id", gift.id).single();
  let justPaid: { name: string; amount_cents: number } | null = null;
  if (typeof paidParam === "string" && /^[0-9a-f-]{36}$/.test(paidParam)) {
    const { data: c } = await createAdminClient().from("contributions").select("contributor_name, amount_cents").eq("id", paidParam).eq("gift_id", gift.id).maybeSingle();
    if (c) justPaid = { name: c.contributor_name, amount_cents: c.amount_cents };
  }

  // Public vote count per option (who voted stays private)
  const votes = new Map<string, number>();
  if (voting) {
    const supabase = await createClient();
    const { data: rows } = await supabase.rpc("gift_votes", { p_gift_id: gift.id });
    for (const r of (rows ?? []) as { option_id: string; votes: number }[]) votes.set(r.option_id, Number(r.votes));
  }

  return (
    <div className="flex flex-col gap-7">
      {justPaid && (
        <section className="flex flex-col items-center gap-3 border-2 border-forest bg-forest p-8 text-center text-ivory" role="status">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-ivory text-[28px] text-forest" aria-hidden>✓</div>
          <div className="font-serif text-[38px] leading-tight">Thank you, {justPaid.name.split(" ")[0]}! You&apos;re in 🥂</div>
          <p className="m-0 text-[17px] text-[#D3DDD6]">
            Your payment of <b className="text-ivory">{formatUSD(justPaid.amount_cents)}</b> is confirmed. You don&apos;t need to do anything else.
          </p>
          <p className="m-0 text-sm text-[#D3DDD6]">Stripe sent you a receipt by email. The bar below updates in a few seconds.</p>
          <Link href="/account/wishlist" className="mt-1 text-sm text-gold-light underline underline-offset-4 hover:text-ivory">
            Make your own wishlist →
          </Link>
        </section>
      )}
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
                  <div className="text-sm text-muted">{o.catalog_items.city} · {votes.get(o.id) ?? 0} {votes.get(o.id) === 1 ? "vote" : "votes"}</div>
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

      <AnimatedProgress raised={raised} goal={gift.goal_cents} paidCount={paidCount} people={gift.expected_people} celebrate={!!justPaid} />


      {gift.status === "collecting" ? (
        <section className="flex flex-col gap-4 border border-line bg-white p-5">
          <PayGate slug={gift.slug} justPaid={justPaid}>
            <PaySheet suggested={formatUSD(chips[0])}>
              <PayForm
                slug={gift.slug}
                chips={chips}
                minCents={minCents}
                options={gift.gift_options.map((o) => ({ id: o.id, title: o.catalog_items.title }))}
              />
            </PaySheet>
          </PayGate>
          {contact?.recipient_email && <ContactCheck slug={gift.slug} masked={maskEmail(contact.recipient_email)} name={gift.recipient_name} />}
          <p className="m-0 text-center text-xs text-muted">
            Secure payment by Stripe (test mode: use card 4242 4242 4242 4242). Your amount is private: only the organizer sees who gave what.{" "}
            <b className="text-ink">Salut Guarantee:</b> if the gift doesn&apos;t happen, everyone gets their money back.
          </p>
        </section>
      ) : (
        <section className="border border-forest bg-forest p-6 text-center text-ivory">
          <div className="font-serif text-[30px]">Fully funded 🎉</div>
          <p className="m-0 text-[#D3DDD6]">Thanks to everyone who chipped in. Salut is booking it now.</p>
        </section>
      )}
    </div>
  );
}
