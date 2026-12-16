/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { Suspense } from "react";
import Loading from "@/components/Loading";
import { notFound } from "next/navigation";
import PhotoBox from "@/components/PhotoBox";
import TierBadge from "@/components/TierBadge";
import BookForm from "./BookForm";
import { getSameVenueOptions, getSurprise, giftPeople } from "@/lib/surprise";
import { formatBooking } from "@/lib/booking";
import { claimState } from "@/lib/claim";
import { claimGift } from "./actions";
import { createAdminClient } from "@/lib/supabase/admin";
import { canChoosePeople, formatUSD, peopleLabel } from "@/lib/catalog";

// Screen 9: the surprise. The link the organizer sends to the birthday person.

export const metadata = { title: "A gift for you — Salut", robots: { index: false } };

export default function SurprisePage(props: PageProps<"/surprise/[token]">) {
  return (
    <div className="min-h-screen bg-forest text-ivory">
      <Suspense fallback={<Loading label="Opening your gift…" tone="dark" />}>
        <SurpriseView params={props.params} searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}

async function SurpriseView({ params, searchParams }: { params: PageProps<"/surprise/[token]">["params"]; searchParams: PageProps<"/surprise/[token]">["searchParams"] }) {
  const { token } = await params;
  const sp = await searchParams;
  const changed = sp.changed === "1";
  const preview = sp.preview === "1";
  const s = await getSurprise(token);
  if (!s) notFound();
  const { gift, item, voucher, friends } = s;
  const claim = await claimState(token, voucher.claim_hash);
  // First real visit (not the organizer's preview): remember it was opened, so the organizer sees "Opened ✓"
  if (!preview && !s.voucher.surprise_opened_at) {
    await createAdminClient().from("vouchers").update({ surprise_opened_at: new Date().toISOString() }).eq("id", voucher.id).is("surprise_opened_at", null);
  }
  const names = friends.map((f) => f.name);
  const namesText = names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : names[0] ?? "Your friends";
  const notes = friends.filter((f) => f.note);
  const isExperience = item.kind === "experience";
  const hasOptions = canChoosePeople(item) || (await getSameVenueOptions(item)).length > 0;

  return (
    <main className="mx-auto flex w-full max-w-[680px] flex-col gap-8 px-6 py-12">
      <div className="text-center font-serif text-[22px] tracking-[0.28em]">SALUT</div>

      <header className="flex flex-col items-center gap-4 text-center">
        {gift.recipient_photo_url && (
          <img src={gift.recipient_photo_url} alt={gift.recipient_name} className="h-36 w-36 rounded-full border-4 border-gold-light object-cover" />
        )}
        <div className="text-xs font-semibold tracking-[0.24em] text-gold-light">{(gift.occasion ?? "A gift").toUpperCase()}</div>
        <h1 className="m-0 font-serif text-[44px] leading-[1.05] font-medium md:text-[56px]">{gift.recipient_name}, this is for you.</h1>
        <p className="m-0 text-[#D3DDD6]">From {namesText}, with love.</p>
      </header>

      {changed && <div className="rounded border border-gold-light p-4 text-center" role="status">Your gift was updated. {voucher.booking_at ? "Your date and booking number stay the same. Download your updated ticket below." : "Now choose your date below."}</div>}

      <section className="flex flex-col bg-ivory text-ink">
        <PhotoBox src={item.photo_url} label={item.title} className="h-[260px]" />
        <div className="flex flex-col gap-3 p-6">
          <div className="text-xs font-semibold text-gold"><TierBadge tier={item.tier} /></div>
          <h2 className="m-0 font-serif text-[34px] leading-tight font-medium">{item.title}</h2>
          {isExperience && <div className="text-sm text-muted">For {peopleLabel(giftPeople(s))} · {item.venues?.name}</div>}
          <p className="m-0 text-muted">{item.description}</p>
          <ul className="m-0 flex list-none flex-col gap-1 p-0 text-sm">
            {item.includes.map((l) => <li key={l}><span className="text-gold">— </span>{l}</li>)}
          </ul>
          {item.venues && <p className="m-0 text-sm text-muted">At <b className="text-ink">{item.venues.name}</b>, {item.venues.city}</p>}

          {claim === "mine" ? (
            <>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
            <div>
              <div className="text-xs tracking-[0.2em] text-muted">YOUR CODE</div>
              <div className="font-mono text-[24px] tracking-widest">{voucher.code}</div>
            </div>
            {voucher.extra_credit_cents > 0 && (
              <div className="rounded-full bg-forest/10 px-4 py-2 text-sm text-forest">
                + {formatUSD(voucher.extra_credit_cents)} extra credit at this venue
              </div>
            )}
          </div>

          {voucher.status === "redeemed" ? (
            <div className="flex flex-col gap-2 border-t border-line pt-4">
              <p className="m-0 font-medium text-forest">Enjoyed ✓ We hope it was unforgettable.</p>
              <a href={`/surprise/${token}/ticket`} className="w-fit text-sm text-muted underline">Download your ticket as a keepsake (marked as used)</a>
            </div>
          ) : isExperience ? (
            <div className="flex flex-col gap-2 border-t border-line pt-4">
              {voucher.booking_at && (
                <p className="m-0">
                  Booking confirmed for <b>{formatBooking(voucher.booking_at)}</b>{voucher.booking_ref && <> · No. <b>{voucher.booking_ref}</b></>}
                </p>
              )}
              {voucher.booking_at && (
                <a href={`/surprise/${token}/ticket`} className="mt-1 flex w-fit items-center gap-2 rounded-full border-0 bg-gold px-5 py-2.5 text-sm font-medium text-ivory no-underline hover:bg-ink">
                    ↓ Download my ticket (PDF)
                </a>
              )}
              <BookForm token={token} current={voucher.booking_at} />
            </div>
          ) : (
            <div className="flex flex-col gap-2 border-t border-line pt-4">
              <p className="m-0 text-sm text-muted">Salut will contact you to deliver it, gift-wrapped, with a card from everyone.</p>
              <a href={`/surprise/${token}/ticket`} className="flex w-fit items-center gap-2 rounded-full border-0 bg-gold px-5 py-2.5 text-sm font-medium text-ivory no-underline hover:bg-ink">
                ↓ Download my gift voucher (PDF)
              </a>
            </div>
          )}

          {voucher.status !== "redeemed" && hasOptions && (
            <div className="flex flex-col gap-2 border-t border-line pt-4">
              <span className="text-sm text-muted">Want to make it yours? Choose how many people go, or pick another experience at the same place.</span>
              <Link href={`/surprise/${token}/change`} className="w-fit rounded-full border border-forest px-5 py-2.5 text-sm font-medium text-forest no-underline hover:bg-forest hover:text-ivory">
                Change my gift
              </Link>
            </div>
          )}
            </>
          ) : preview ? (
            <p className="m-0 border-t border-line pt-4 text-sm text-muted">
              Preview: this is what {gift.recipient_name} sees. The code, booking and ticket appear only on the phone that claims the gift.
            </p>
          ) : claim === "unclaimed" ? (
            <form action={claimGift} className="flex flex-col gap-3 border-t border-line pt-4">
              <input type="hidden" name="token" value={token} />
              <p className="m-0 text-sm text-muted">
                Are you {gift.recipient_name}? Claim your gift on this phone to see your code, book your date and download your ticket. Only one phone can claim it.
              </p>
              <button type="submit" className="w-fit cursor-pointer rounded-full border-0 bg-forest px-6 py-3 text-ivory hover:bg-ink">
                This is me, {gift.recipient_name.split(" ")[0]} · Claim my gift
              </button>
            </form>
          ) : (
            <p className="m-0 border-t border-line pt-4 text-sm text-muted">
              🔒 This gift was already claimed on another phone. If that was you on a different phone, ask the person who organized it to unlock it from their Salut panel.
            </p>
          )}
        </div>
      </section>

      {notes.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="m-0 text-center font-serif text-[30px] font-medium">Messages</h2>
          {notes.map((n, i) => (
            <figure key={i} className="m-0 rounded bg-white/10 p-4">
              <blockquote className="m-0 font-serif text-[20px]">“{n.note}”</blockquote>
              <figcaption className="mt-1 text-sm text-[#D3DDD6]">— {n.name}</figcaption>
            </figure>
          ))}
        </section>
      )}

      <p className="m-0 text-center text-xs text-[#D3DDD6]">Gifted together on Salut · Salut Guarantee</p>
    </main>
  );
}
