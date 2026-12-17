/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import PhotoBox from "@/components/PhotoBox";
import TierBadge from "@/components/TierBadge";
import BookForm from "./BookForm";
import { getSameVenueOptions, getSurprise, giftPeople, recipientEmail } from "@/lib/surprise";
import { formatBooking } from "@/lib/booking";
import { claimState } from "@/lib/claim";
import ClaimBox from "./ClaimBox";
import ShareMoment from "@/components/social/ShareMoment";
import ReviewForm from "./ReviewForm";
import { canShareMomentNow } from "@/lib/socialData";
import { maskEmail } from "@/lib/gifts";
import { createAdminClient } from "@/lib/supabase/admin";
import { canChoosePeople, formatUSD, peopleLabel } from "@/lib/catalog";

// Screen 9: the surprise. The link the organizer sends to the birthday person.
// A full-bleed opening ("Sofía, your friends have a surprise for you"), then the gift,
// then the one next step: claim it, book the date, or keep the ticket.

export const metadata = { title: "A gift for you — Salut", robots: { index: false } };

// Gentle entrance for the opening lines. Uses @starting-style, so it plays once on arrival
// and only when the person hasn't asked for reduced motion (otherwise everything is simply there).
const RISE = "motion-safe:transition-[opacity,translate] motion-safe:duration-[1100ms] motion-safe:ease-[cubic-bezier(0.2,0.6,0.2,1)] motion-safe:starting:translate-y-5 motion-safe:starting:opacity-0";
const RISE_1 = `${RISE} motion-safe:delay-[150ms]`;
const RISE_2 = `${RISE} motion-safe:delay-[700ms]`;
const RISE_3 = `${RISE} motion-safe:delay-[1400ms]`;
const RISE_4 = `${RISE} motion-safe:delay-[1900ms]`;

export default function SurprisePage(props: PageProps<"/surprise/[token]">) {
  return (
    <div className="min-h-screen bg-ivory text-ink">
      <Suspense fallback={<SurpriseSkeleton />}>
        <SurpriseView params={props.params} searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}

// Matches the opening: dark full-height photo area with the headline lines at the bottom
function SurpriseSkeleton() {
  return (
    <div className="relative flex min-h-[92svh] flex-col bg-forest text-ivory" role="status" aria-label="Opening your gift…">
      <div className="pt-8 text-center font-serif text-[20px] tracking-[0.32em] text-ivory/80">SALUT</div>
      <div className="section-wrap mt-auto flex flex-col gap-5 pb-16 md:pb-24">
        <div className="h-3 w-36 animate-pulse rounded bg-ivory/10" />
        <div className="h-12 w-11/12 max-w-[720px] animate-pulse rounded bg-ivory/10" />
        <div className="h-12 w-2/3 max-w-[520px] animate-pulse rounded bg-ivory/10" />
        <span className="text-sm text-ivory/75">Opening your gift…</span>
      </div>
    </div>
  );
}

function firstName(name: string) {
  return name.trim().split(/\s+/)[0] || name;
}

// "Ana", "Ana and Luis", "Ana, Luis and Marta", "Ana, Luis, Marta, Pablo and 4 more friends"
function joinNames(names: string[]) {
  if (names.length === 0) return "your friends";
  if (names.length === 1) return names[0];
  if (names.length <= 5) return `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
  const rest = names.length - 4;
  return `${names.slice(0, 4).join(", ")} and ${rest} more friends`;
}

function mapsUrl(parts: (string | null | undefined)[]) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(parts.filter(Boolean).join(", "))}`;
}

function ShieldIcon({ className = "" }: { className?: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" className={`shrink-0 ${className}`}>
      <path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z" />
      <path d="M8.5 12l2.5 2.5 4.5-5" />
    </svg>
  );
}

function PinIcon({ className = "" }: { className?: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" className={`shrink-0 ${className}`}>
      <path d="M12 21s-7-6.2-7-11.5a7 7 0 0114 0C19 14.8 12 21 12 21z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </svg>
  );
}

function DownloadIcon({ className = "" }: { className?: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" className={`shrink-0 ${className}`}>
      <path d="M12 4v11m0 0l-4.5-4.5M12 15l4.5-4.5M5 19.5h14" />
    </svg>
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
  const { data: existingReview } = claim === "mine"
    ? await createAdminClient().from("reviews").select("rating, body").eq("voucher_id", voucher.id).maybeSingle()
    : { data: null };
  const email = claim === "mine" ? null : await recipientEmail(gift.id);
  // No email yet (the organizer gives the link by hand): is someone already waiting for the organizer's OK?
  const { data: pendingRow } = !email && claim !== "mine"
    ? await createAdminClient().from("group_gifts").select("pending_at, pending_claim_hash").eq("id", gift.id).single()
    : { data: null };
  const pending = pendingRow?.pending_at ? await claimState(token, pendingRow.pending_claim_hash) : null;
  // First real visit (not the organizer's preview): remember it was opened, so the organizer sees "Opened ✓"
  if (!preview && !s.voucher.surprise_opened_at) {
    await createAdminClient().from("vouchers").update({ surprise_opened_at: new Date().toISOString() }).eq("id", voucher.id).is("surprise_opened_at", null);
  }
  const firstNames = [...new Set(friends.map((f) => firstName(f.name)).filter(Boolean))];
  const fromText = joinNames(firstNames);
  const notes = friends.filter((f) => f.note);
  const isExperience = item.kind === "experience";
  const hasOptions = canChoosePeople(item) || (await getSameVenueOptions(item)).length > 0;
  const canChange = voucher.status !== "redeemed" && hasOptions;
  const recipientFirst = firstName(gift.recipient_name);
  const venue = item.venues;
  const ticketHref = `/surprise/${token}/ticket`;
  const changeHref = `/surprise/${token}/change`;

  return (
    <main>
      {/* ---------- The opening: full-bleed photo, the surprise, then the gift ---------- */}
      <section className="relative isolate flex min-h-[92svh] flex-col overflow-hidden bg-ink text-ivory">
        <div aria-hidden="true" className="absolute inset-0 -z-10">
          <div className="hero-slide-1 absolute inset-0">
            <PhotoBox src={item.photo_url} label={item.title} className="h-full" priority />
          </div>
          <div className="absolute inset-0 bg-linear-to-b from-ink/60 via-ink/10 to-transparent" />
          <div className="absolute inset-0 bg-linear-to-t from-ink/90 via-ink/45 to-ink/10" />
        </div>

        <div className="flex flex-col items-center gap-4 px-5 pt-8">
          <div className="font-serif text-[20px] tracking-[0.32em] text-ivory">SALUT</div>
          {preview && (
            <div className="label-caps inline-flex items-center gap-2 rounded-full border border-[color-mix(in_srgb,var(--color-ivory)_35%,transparent)] bg-ink/40 px-4 py-2 text-ivory/90 backdrop-blur-sm" role="note">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-gold-light" />
              Preview · what {recipientFirst} will see
            </div>
          )}
        </div>

        <div className="section-wrap mt-auto pt-16 pb-14 md:pb-20">
          <div className="flex max-w-[880px] flex-col gap-5 md:gap-6">
            {gift.recipient_photo_url && (
              <img
                src={gift.recipient_photo_url}
                alt={gift.recipient_name}
                className={`h-20 w-20 rounded-full border-2 border-gold-light object-cover shadow-lg md:h-24 md:w-24 ${RISE_1}`}
              />
            )}
            <div className={`label-caps text-gold-light ${RISE_1}`}>{gift.occasion ? `${gift.occasion} · A surprise` : "A surprise for you"}</div>
            <h1 className={`m-0 font-serif text-[42px] leading-[1.03] font-medium text-balance md:text-[72px] lg:text-[84px] ${RISE_2}`}>
              {recipientFirst}, your friends have a surprise for you.
            </h1>

            <div className={`flex flex-col gap-2 border-t border-[color-mix(in_srgb,var(--color-ivory)_25%,transparent)] pt-5 ${RISE_3}`}>
              <div className="label-caps text-ivory/75">Your gift</div>
              <p className="m-0 font-serif text-[30px] leading-[1.1] md:text-[40px]">{item.title}</p>
              {venue && (
                <p className="m-0 text-[15px] text-ivory/85">
                  {isExperience ? `For ${peopleLabel(giftPeople(s))} · ` : ""}
                  {venue.name}, {venue.city}
                </p>
              )}
            </div>

            <div className={`flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between ${RISE_4}`}>
              <p className="m-0 max-w-[520px] text-[16px] leading-relaxed text-ivory/85">
                From <span className="text-ivory">{fromText}</span>, with love.
              </p>
              <a
                href="#gift"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-ivory px-[30px] py-[14px] text-[15px] font-medium tracking-[0.02em] text-ink no-underline transition-colors hover:bg-gold-light focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-light"
              >
                Open your gift
                <span aria-hidden="true">↓</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- The gift and the one next step ---------- */}
      <section id="gift" className="section-wrap py-14 md:py-24">
        {changed && (
          <div className="mb-10 flex items-start gap-3 border border-line border-l-2 border-l-gold bg-white px-5 py-4 text-[15px] leading-relaxed md:mb-14" role="status">
            <span aria-hidden="true" className="mt-0.5 text-gold">✓</span>
            <span>
              <b className="font-semibold">Your gift was updated.</b>{" "}
              {voucher.booking_at ? "Your date and booking number stay the same. Your updated ticket is ready below." : "Now choose your date below."}
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-20">
          {/* The experience itself */}
          <div className="reveal flex min-w-0 flex-col gap-6">
            <div className="zoom-slow relative aspect-[4/3] bg-sand lg:aspect-[4/5]">
              <PhotoBox src={item.photo_url} label={item.title} className="absolute inset-0 h-full" loading="lazy" sizes="(min-width: 1024px) 50vw, 100vw" />
            </div>
            <div className="flex flex-col gap-4">
              <div className="text-[11px] font-medium text-gold">
                <TierBadge tier={item.tier} />
              </div>
              <h2 className="m-0 font-serif text-[36px] leading-[1.05] font-medium md:text-[48px]">{item.title}</h2>
              {isExperience && (
                <div className="label-caps text-muted">
                  For {peopleLabel(giftPeople(s))}
                  {venue ? ` · ${venue.name}` : ""}
                </div>
              )}
              <p className="m-0 text-[16px] leading-relaxed text-muted">{item.description}</p>
              {item.includes.length > 0 && (
                <ul className="m-0 flex list-none flex-col p-0">
                  {item.includes.map((l) => (
                    <li key={l} className="flex gap-3 border-t border-line py-3 text-[15px] last:border-b">
                      <span aria-hidden="true" className="text-gold">—</span>
                      {l}
                    </li>
                  ))}
                </ul>
              )}
              {venue && (
                <p className="m-0 text-[15px] text-muted">
                  At <span className="font-medium text-ink">{venue.name}</span>, {venue.city}
                </p>
              )}
            </div>
          </div>

          {/* What to do now */}
          <div className="flex min-w-0 flex-col gap-6 lg:sticky lg:top-10 lg:self-start">
            {claim === "mine" ? (
              <>
                {voucher.status === "redeemed" ? (
                  // Keepsake: the experience already happened
                  <div className="relative overflow-hidden bg-forest p-7 text-ivory md:p-10">
                    <div aria-hidden="true" className="pointer-events-none absolute inset-3 border border-[color-mix(in_srgb,var(--color-gold-light)_45%,transparent)]" />
                    <div className="relative flex flex-col gap-4 text-center">
                      <div className="label-caps text-gold-light">A keepsake</div>
                      <p className="m-0 font-serif text-[34px] leading-[1.1] md:text-[42px]">Enjoyed. We hope it was unforgettable.</p>
                      {voucher.booking_at && <p className="m-0 text-[15px] text-ivory/85">{formatBooking(voucher.booking_at)}</p>}
                      <p className="m-0 text-[15px] text-ivory/85">A gift from {fromText}.</p>
                      <div className="mx-auto mt-2 flex flex-col items-center gap-1 border-t border-[color-mix(in_srgb,var(--color-ivory)_25%,transparent)] pt-4">
                        <span className="label-caps text-ivory/70">Gift code</span>
                        <span className="font-mono text-[20px] tracking-[0.2em]">{voucher.code}</span>
                      </div>
                      <a
                        href={ticketHref}
                        className="mx-auto mt-2 inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-[color-mix(in_srgb,var(--color-ivory)_70%,transparent)] px-[28px] py-[13px] text-[15px] font-medium text-ivory no-underline transition-colors hover:bg-ivory hover:text-ink"
                      >
                        <DownloadIcon />
                        Download keepsake ticket (PDF)
                      </a>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-6 border border-line bg-white p-6 md:p-9">
                    {isExperience && voucher.booking_at ? (
                      // Booked: date, number, where to go, the ticket
                      <>
                        <div className="flex flex-col gap-3">
                          <div className="label-caps text-gold">Booking confirmed</div>
                          <p className="m-0 font-serif text-[32px] leading-[1.1] md:text-[40px]">{formatBooking(voucher.booking_at)}</p>
                          {voucher.booking_ref && (
                            <p className="m-0 text-[15px] text-muted">
                              Booking no. <span className="font-mono font-medium tracking-[0.08em] text-ink">{voucher.booking_ref}</span>
                            </p>
                          )}
                        </div>
                        {venue && (
                          <div className="flex items-start gap-3 border-t border-line pt-5">
                            <PinIcon className="mt-0.5 text-gold" />
                            <div className="flex min-w-0 flex-col gap-1 text-[15px]">
                              <span className="font-medium">{venue.name}</span>
                              <span className="text-muted">{venue.address ? `${venue.address}, ${venue.city}` : venue.city}</span>
                              <a
                                href={mapsUrl([venue.name, venue.address, venue.city])}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-1 inline-flex min-h-[44px] w-fit items-center text-[14px] text-ink underline decoration-line underline-offset-[6px] hover:text-gold"
                              >
                                Open in Maps<span className="sr-only"> (opens in a new tab)</span>
                              </a>
                            </div>
                          </div>
                        )}
                        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                          <a href={ticketHref} className="btn-primary">
                            <DownloadIcon />
                            Download ticket (PDF)
                          </a>
                          {canChange && (
                            <Link href={changeHref} className="btn-outline">
                              Change my gift
                            </Link>
                          )}
                        </div>
                        <details className="group border-t border-line pt-4">
                          <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between text-[15px] font-medium [&::-webkit-details-marker]:hidden">
                            Need another date?
                            <span aria-hidden="true" className="text-muted transition-transform group-open:rotate-45">+</span>
                          </summary>
                          <div className="pt-3">
                            <BookForm token={token} current={voucher.booking_at} />
                          </div>
                        </details>
                      </>
                    ) : isExperience ? (
                      // Claimed, not booked yet: the next step is the date
                      <>
                        <div className="flex flex-col gap-3">
                          <div className="label-caps text-gold">Next step</div>
                          <p className="m-0 font-serif text-[34px] leading-[1.08] md:text-[42px]">Book your date</p>
                          <p className="m-0 text-[15px] leading-relaxed text-muted">
                            Choose the day and time that suit you{venue ? `. ${venue.name} sees it right away` : ""}. Your ticket is ready as soon as you book.
                          </p>
                        </div>
                        <BookForm token={token} current={voucher.booking_at} />
                      </>
                    ) : (
                      // A piece to keep: Salut delivers it
                      <>
                        <div className="flex flex-col gap-3">
                          <div className="label-caps text-gold">It&apos;s yours</div>
                          <p className="m-0 font-serif text-[34px] leading-[1.08] md:text-[42px]">We&apos;ll bring it to you</p>
                          <p className="m-0 text-[15px] leading-relaxed text-muted">
                            Salut will contact you to deliver it, gift-wrapped, with a card from everyone.
                          </p>
                        </div>
                        <div>
                          <a href={ticketHref} className="btn-primary">
                            <DownloadIcon />
                            Download gift voucher (PDF)
                          </a>
                        </div>
                      </>
                    )}

                    <div className="flex flex-wrap items-end justify-between gap-4 border-t border-line pt-5">
                      <div className="flex flex-col gap-1">
                        <span className="label-caps text-muted">Your gift code</span>
                        <span className="font-mono text-[22px] tracking-[0.18em]">{voucher.code}</span>
                      </div>
                      {voucher.extra_credit_cents > 0 && (
                        <span className="rounded-full bg-[color-mix(in_srgb,var(--color-forest)_8%,transparent)] px-4 py-2 text-[13px] text-forest">
                          + {formatUSD(voucher.extra_credit_cents)} extra credit at this venue
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Social: after the experience, the recipient can share a Moment (ShareMoment renders nothing before) */}
                <div className="empty:hidden [&>form]:border-t-0 [&>form]:pt-0 border border-line bg-white p-6 md:p-9">
                  <ShareMoment token={token} voucher={voucher} />
                </div>

                {/* Verified review, same rule as Moments: only after the experience */}
                {claim === "mine" && canShareMomentNow(voucher) && (
                  <div className="border border-line bg-white p-6 md:p-9">
                    <ReviewForm token={token} existing={existingReview} />
                  </div>
                )}

                {canChange && !(isExperience && voucher.booking_at) && (
                  <div className="flex flex-col gap-4 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
                    <p className="m-0 max-w-[340px] text-[15px] leading-relaxed text-muted">
                      {isExperience ? "Want to make it yours? Choose how many people go, or pick another experience at the same place." : "Want something else? Pick another piece from the same collection."}
                    </p>
                    <Link href={changeHref} className="btn-outline shrink-0">
                      Change my gift
                    </Link>
                  </div>
                )}
              </>
            ) : preview ? (
              <div className="flex flex-col gap-3 border border-dashed border-line bg-sand/60 p-6 md:p-8" role="note">
                <div className="label-caps text-muted">Preview mode</div>
                <p className="m-0 text-[15px] leading-relaxed text-muted">
                  This is what {gift.recipient_name} sees. The gift code, booking and ticket appear only on the phone that claims the gift.
                </p>
              </div>
            ) : (
              <ClaimBox token={token} name={gift.recipient_name} masked={email ? maskEmail(email) : null} claimedElsewhere={claim === "other"} pending={pending === "mine" ? "mine" : pending ? "other" : null} />
            )}
          </div>
        </div>
      </section>

      {/* ---------- Messages from the friends ---------- */}
      {(notes.length > 0 || firstNames.length > 0) && (
        <section className="reveal border-t border-line bg-sand">
          <div className="section-wrap section-pad">
            <div className="mx-auto mb-10 flex max-w-[640px] flex-col items-center gap-4 text-center md:mb-14">
              <div className="label-caps text-gold">Given together</div>
              <h2 className="m-0 font-serif text-[36px] leading-[1.05] font-medium md:text-[52px]">{notes.length > 0 ? "A few words from your friends" : "From the people who love you"}</h2>
              <p className="m-0 text-[15px] leading-relaxed text-muted">{firstNames.join(" · ")}</p>
            </div>
            {notes.length > 0 && (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {notes.map((n, i) => (
                  <figure key={i} className="m-0 flex flex-col justify-between gap-5 border border-line bg-ivory p-7 md:p-8">
                    <blockquote className="m-0 font-serif text-[22px] leading-[1.35] md:text-[24px]">“{n.note}”</blockquote>
                    <figcaption className="label-caps text-gold">{firstName(n.name)}</figcaption>
                  </figure>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      <footer className="section-wrap flex flex-col items-center gap-3 py-12 text-center">
        <div className="font-serif text-[18px] tracking-[0.32em]">SALUT</div>
        <p className="m-0 flex items-center gap-2 text-[13px] text-muted">
          <ShieldIcon className="text-forest" />
          Gifted together on Salut · Protected by the Salut Guarantee
        </p>
        <p className="m-0 font-serif text-[22px] italic text-forest">Salut — to you, from all of us.</p>
      </footer>
    </main>
  );
}
