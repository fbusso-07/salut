import Link from "next/link";
import DeliveryForm from "./DeliveryForm";
import { createAdminClient } from "@/lib/supabase/admin";
import { confirmRecipient, rejectRecipient, sendNewLink } from "./actions";
import { formatBookingDate } from "@/lib/booking";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import AnimatedProgress from "@/components/AnimatedProgress";
import CopyButton from "@/components/CopyButton";
import SignInButton from "@/components/SignInButton";
import RecipientPhotoUploader from "@/components/RecipientPhotoUploader";
import { createClient } from "@/lib/supabase/server";
import { formatUSD } from "@/lib/catalog";
import { maskEmail, siteUrl, suggestedCents, whatsappShareUrl } from "@/lib/gifts";
import { formatDeadline, getGiftBySlug } from "@/lib/giftData";

// Screen 8: organizer panel. Share the link, see who paid (amounts private to the organizer), send reminders.

export const metadata = { title: "Your group gift — Salut" };

export default function ManagePage(props: PageProps<"/g/[slug]/manage">) {
  return (
    <div className="min-h-screen bg-ivory text-ink">
      <SiteHeader />
      <main className="mx-auto w-full max-w-[1040px] px-5 pt-4 pb-20 md:px-8 md:pt-8 md:pb-28">
        <Suspense fallback={<ManageSkeleton />}>
          <Manage params={props.params} searchParams={props.searchParams} />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}

function ManageSkeleton() {
  return (
    <div className="flex flex-col gap-8" role="status" aria-label="Loading your gift…">
      <div className="h-3 w-48 animate-pulse rounded-full bg-sand" />
      <div className="flex flex-col gap-3">
        <div className="h-3 w-32 animate-pulse rounded-full bg-sand" />
        <div className="h-12 w-full max-w-[520px] animate-pulse rounded bg-sand" />
      </div>
      <div className="h-[72px] w-full animate-pulse bg-sand" />
      <div className="h-[160px] w-full animate-pulse bg-sand" />
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="h-[220px] animate-pulse bg-sand" />
        <div className="h-[220px] animate-pulse bg-sand" />
      </div>
      <span className="sr-only">Loading your gift…</span>
    </div>
  );
}

type Contribution = { id: string; contributor_name: string; amount_cents: number; note: string | null; created_at: string };

// Consistent buttons on this panel (44px+ touch targets)
const btnPrimary =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-forest px-6 py-3 text-sm font-medium tracking-[0.02em] text-ivory no-underline transition-colors hover:bg-ink max-sm:w-full";
const btnOutline =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-ink px-6 py-3 text-sm font-medium tracking-[0.02em] text-ink no-underline transition-colors hover:bg-ink hover:text-ivory max-sm:w-full";
const card = "flex flex-col gap-5 border border-line bg-white p-6 md:p-8";

const STAGES = ["Collecting", "Funded", "Surprise sent", "Opened", "Claimed"] as const;

function CardHead({ eyebrow, title, children }: { eyebrow: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="label-caps text-gold">{eyebrow}</div>
      <h2 className="m-0 font-serif text-[28px] leading-[1.1] font-medium md:text-[32px]">{title}</h2>
      {children && <p className="m-0 text-sm leading-relaxed text-muted">{children}</p>}
    </div>
  );
}

function Notice({ children }: { children: React.ReactNode }) {
  return (
    <div role="note" className="flex items-start gap-3 border-l-2 border-gold bg-[color:color-mix(in_srgb,var(--color-gold-light)_22%,white)] px-4 py-3 text-sm text-ink">
      <span aria-hidden="true" className="font-semibold text-gold">!</span>
      <span>{children}</span>
    </div>
  );
}

function WhatsAppIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" className="shrink-0">
      <path d="M4 20l1.3-4A8 8 0 1 1 8 18.8z" />
      <path d="M9 9.5c.3 1.8 1.7 3.6 3.6 4.4l1-1 2 .8c-.2 1-1 1.6-2 1.5-2.8-.4-5.3-2.9-5.6-5.6-.1-1 .5-1.8 1.5-2l.8 2z" />
    </svg>
  );
}

async function Manage({ params, searchParams }: { params: PageProps<"/g/[slug]/manage">["params"]; searchParams: PageProps<"/g/[slug]/manage">["searchParams"] }) {
  const { slug } = await params;
  const isNew = (await searchParams).new === "1";
  const data = await getGiftBySlug(slug);
  if (!data) notFound();
  const { gift, raised, paidCount } = data;

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return (
      <div className="mx-auto flex max-w-[560px] flex-col items-center gap-5 py-16 text-center md:py-24">
        <div className="label-caps text-gold">Organizer panel</div>
        <h1 className="m-0 font-serif text-[40px] leading-[1.05] font-medium md:text-[52px]">Sign in to manage this gift</h1>
        <p className="m-0 text-muted">Use the Google account you created the gift with.</p>
        <SignInButton next={`/g/${slug}/manage`} label="Continue with Google" className={`${btnPrimary} cursor-pointer border-0`} />
      </div>
    );
  }
  if (user.id !== gift.organizer_id) {
    return (
      <div className="mx-auto flex max-w-[560px] flex-col items-center gap-5 py-16 text-center md:py-24">
        <div className="label-caps text-gold">Organizer panel</div>
        <h1 className="m-0 font-serif text-[36px] leading-[1.05] font-medium md:text-[44px]">Only the organizer can see this page</h1>
        <p className="m-0 text-muted">You can still open the gift and chip in like everyone else.</p>
        <Link href={`/g/${slug}`} className={btnPrimary}>Open the gift</Link>
      </div>
    );
  }

  // Security rules let only the organizer read these rows
  const { data: rows } = await supabase
    .from("contributions")
    .select("id, contributor_name, amount_cents, note, created_at")
    .eq("gift_id", gift.id)
    .eq("status", "paid")
    .order("created_at", { ascending: false });
  const contributions = (rows ?? []) as Contribution[];

  // Voucher (exists once the gift is fully funded). Security rules let the organizer read it.
  const { data: voucher } = await supabase
    .from("vouchers")
    .select("code, status, booking_at, extra_credit_cents, reveal_token, surprise_sent_at, surprise_opened_at, claimed_at, catalog_items!vouchers_item_id_fkey(title)")
    .eq("gift_id", gift.id)
    .maybeSingle();
  // The recipient's email is private: only the server reads it, and only after checking this is the organizer (above)
  const { data: photoRow } = await createAdminClient().from("group_gifts").select("recipient_photo_url, recipient_email, reveal_on, contact_flags, pending_email, pending_at").eq("id", gift.id).single();
  const recipientPhoto = photoRow?.recipient_photo_url as string | null;

  const link = `${siteUrl()}/g/${gift.slug}`;
  const each = formatUSD(suggestedCents(gift.goal_cents, gift.expected_people));
  const title = gift.gift_options[0]?.catalog_items.title ?? "a gift";
  const invite = `We're giving ${gift.recipient_name} ${gift.gift_options.length > 1 ? "an unforgettable gift (vote for your favorite!)" : title.toLowerCase()} 🎁 Chip in here, about ${each} each, by ${formatDeadline(gift.deadline)}: ${link}`;
  const reminder = `Quick reminder: we're ${formatUSD(Math.max(gift.goal_cents - raised, 0))} away from ${gift.recipient_name}'s gift. It takes one tap: ${link}`;

  const cancelled = gift.status === "cancelled";
  const collecting = !voucher && gift.status === "collecting";
  const stage = voucher?.claimed_at ? 4 : voucher?.surprise_opened_at ? 3 : voucher?.surprise_sent_at ? 2 : voucher || gift.status !== "collecting" ? 1 : 0;
  const flags = (photoRow?.contact_flags ?? 0) as number;
  const voucherItem = (voucher?.catalog_items as unknown as { title: string } | null)?.title;

  const shareCard = (
    <section className={collecting ? "flex flex-col gap-5 bg-forest p-6 text-ivory md:p-8" : card} aria-labelledby="share">
      <div className="flex flex-col gap-2">
        <div className={`label-caps ${collecting ? "text-gold-light" : "text-gold"}`}>Invite the group</div>
        <h2 id="share" className="m-0 font-serif text-[28px] leading-[1.1] font-medium md:text-[32px]">Share one link</h2>
        <p className={`m-0 text-sm leading-relaxed ${collecting ? "text-ivory/80" : "text-muted"}`}>
          Friends open it and pay their part in one tap{gift.gift_options.length > 1 ? ", voting for their favorite" : ""}. No account needed.
        </p>
      </div>
      <div className={`break-all px-4 py-3 font-mono text-[13px] ${collecting ? "bg-ivory/10 text-ivory" : "bg-sand text-ink"}`}>{link}</div>
      <div className="flex flex-wrap items-center gap-3">
        <a
          href={whatsappShareUrl(invite)}
          target="_blank"
          rel="noopener noreferrer"
          className={collecting ? "inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-ivory px-6 py-3 text-sm font-medium tracking-[0.02em] text-forest no-underline transition-colors hover:bg-white max-sm:w-full" : btnOutline}
        >
          <WhatsAppIcon /> Share on WhatsApp
        </a>
        {collecting ? (
          <span className="[&_button]:min-h-11 [&_button]:border-ivory [&_button]:text-ivory [&_button]:hover:bg-ivory [&_button]:hover:text-forest max-sm:w-full max-sm:[&_button]:w-full">
            <CopyButton text={link} label="Copy link" />
          </span>
        ) : (
          <span className="max-sm:w-full max-sm:[&_button]:w-full [&_button]:min-h-11">
            <CopyButton text={link} label="Copy link" />
          </span>
        )}
        <Link
          href={`/g/${gift.slug}`}
          className={`inline-flex min-h-11 items-center px-2 text-sm underline underline-offset-[6px] max-sm:w-full max-sm:justify-center ${collecting ? "text-ivory decoration-ivory/40 hover:text-gold-light" : "text-ink decoration-line hover:text-gold"}`}
        >
          See what friends see
        </Link>
      </div>
    </section>
  );

  return (
    <div className="flex flex-col gap-8 md:gap-10">
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <ol className="m-0 flex list-none flex-wrap items-center gap-2 p-0">
          <li><Link href="/account" className="text-muted no-underline hover:text-ink">My account</Link></li>
          <li aria-hidden="true">/</li>
          <li><Link href="/account/gifts" className="text-muted no-underline hover:text-ink">My gifts</Link></li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-ink">{gift.recipient_name}</li>
        </ol>
      </nav>

      {/* Status header */}
      <header className="flex flex-col gap-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex min-w-0 flex-col gap-3">
            <div className="label-caps text-gold">{isNew ? "Your group gift is ready" : "Your group gift"}</div>
            <h1 className="m-0 font-serif text-[40px] leading-[1.03] font-medium md:text-[56px]">
              {gift.recipient_name}&apos;s {gift.occasion?.toLowerCase() ?? "gift"}
            </h1>
            <p className="m-0 text-[15px] leading-relaxed text-muted">
              {gift.gift_options.map((o) => o.catalog_items.title).join(" · ")}
              <span aria-hidden="true"> · </span>
              {collecting ? <>collecting until {formatDeadline(gift.deadline)}</> : <>deadline {formatDeadline(gift.deadline)}</>}
            </p>
          </div>
          <span
            className={`label-caps inline-flex min-h-8 items-center gap-2 rounded-full border px-4 py-1.5 ${
              cancelled ? "border-line text-muted" : stage === 0 ? "border-gold text-gold" : "border-forest bg-forest text-ivory"
            }`}
          >
            <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${cancelled ? "bg-muted" : stage === 0 ? "bg-gold" : "bg-gold-light"}`} />
            {cancelled ? "Cancelled" : STAGES[stage]}
          </span>
        </div>

        {!cancelled && (
          <ol aria-label="Gift status" className="m-0 grid list-none grid-cols-5 gap-1.5 p-0 sm:gap-3">
            {STAGES.map((label, i) => (
              <li key={label} aria-current={i === stage ? "step" : undefined} className="flex min-w-0 flex-col gap-2">
                <span aria-hidden="true" className={`h-[3px] rounded-full ${i <= stage ? "bg-forest" : "bg-line"}`} />
                <span className={`text-[10px] leading-tight tracking-[0.08em] uppercase sm:text-[11px] sm:tracking-[0.16em] ${i === stage ? "font-semibold text-ink" : i < stage ? "text-forest" : "text-muted"}`}>
                  {label}
                  <span className="sr-only">{i < stage ? " (done)" : i === stage ? " (current)" : ""}</span>
                </span>
              </li>
            ))}
          </ol>
        )}
      </header>

      {/* Progress */}
      <section aria-label="Progress" className={card}>
        <AnimatedProgress raised={raised} goal={gift.goal_cents} paidCount={paidCount} people={gift.expected_people} />
        <dl className="m-0 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-line pt-5 sm:grid-cols-4">
          {[
            ["Goal", formatUSD(gift.goal_cents)],
            ["Still to raise", formatUSD(Math.max(gift.goal_cents - raised, 0))],
            ["About each", each],
            ["Deadline", formatDeadline(gift.deadline)],
          ].map(([k, v]) => (
            <div key={k} className="flex flex-col gap-1">
              <dt className="label-caps text-muted">{k}</dt>
              <dd className="m-0 font-serif text-[22px] leading-tight tabular-nums">{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      {collecting && shareCard}

      {/* Surprise delivery + voucher (once the gift is fully funded) */}
      {voucher && (
        <section aria-labelledby="surprise" className="flex flex-col border border-line bg-white">
          <div className="relative overflow-hidden bg-forest p-6 text-ivory md:p-8">
            <div aria-hidden="true" className="pointer-events-none absolute inset-2.5 border border-[color:color-mix(in_srgb,var(--color-gold-light)_40%,transparent)]" />
            <div className="relative flex flex-col gap-5">
              <div className="flex flex-col gap-2">
                <div className="label-caps text-gold-light">Fully funded · The voucher</div>
                <h2 id="surprise" className="m-0 font-serif text-[30px] leading-[1.1] font-medium md:text-[38px]">Send {gift.recipient_name} the surprise</h2>
              </div>
              <dl className="m-0 grid gap-x-8 gap-y-4 border-t border-ivory/20 pt-5 sm:grid-cols-2 lg:grid-cols-4">
                {voucherItem && (
                  <div className="flex flex-col gap-1">
                    <dt className="label-caps text-ivory/70">Gift</dt>
                    <dd className="m-0 font-serif text-[20px] leading-tight">{voucherItem}</dd>
                  </div>
                )}
                <div className="flex flex-col gap-1">
                  <dt className="label-caps text-ivory/70">Code</dt>
                  <dd className="m-0 font-mono text-[17px] tracking-[0.08em] text-gold-light">{voucher.code}</dd>
                </div>
                {voucher.extra_credit_cents > 0 && (
                  <div className="flex flex-col gap-1">
                    <dt className="label-caps text-ivory/70">Extra credit</dt>
                    <dd className="m-0 font-serif text-[20px] leading-tight">+ {formatUSD(voucher.extra_credit_cents)}</dd>
                  </div>
                )}
                {voucher.booking_at && (
                  <div className="flex flex-col gap-1">
                    <dt className="label-caps text-ivory/70">Booked for</dt>
                    <dd className="m-0 font-serif text-[20px] leading-tight">{formatBookingDate(voucher.booking_at)}</dd>
                  </div>
                )}
              </dl>
            </div>
          </div>

          <div className="flex flex-col divide-y divide-line">
            {/* Photo */}
            <div className="flex flex-wrap items-center gap-5 p-6 md:p-8">
              {recipientPhoto ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={recipientPhoto} alt={gift.recipient_name} className="h-[72px] w-[72px] rounded-full object-cover" />
              ) : (
                <div aria-hidden="true" className="flex h-[72px] w-[72px] items-center justify-center rounded-full bg-sand font-serif text-[30px] text-gold">{gift.recipient_name.charAt(0)}</div>
              )}
              <div className="flex min-w-0 flex-1 flex-col gap-3">
                <div className="flex flex-col gap-1">
                  <h3 className="m-0 font-serif text-[22px] leading-tight font-medium">A photo of {gift.recipient_name}</h3>
                  <p className="m-0 text-sm text-muted">It opens the surprise page.</p>
                </div>
                <RecipientPhotoUploader giftId={gift.id} hasPhoto={!!recipientPhoto} />
              </div>
            </div>

            {/* Delivery */}
            <div className="flex flex-col gap-5 p-6 md:p-8">
              <div className="flex flex-col gap-1">
                <h3 className="m-0 font-serif text-[22px] leading-tight font-medium">Delivery</h3>
                <p className="m-0 text-sm leading-relaxed text-muted">
                  {voucher.claimed_at ? (
                    <><b className="font-medium text-forest">Claimed.</b> {gift.recipient_name} confirmed the code sent to their email. Only their phone can use it.</>
                  ) : voucher.surprise_opened_at ? (
                    <><b className="font-medium text-forest">Opened.</b> {gift.recipient_name} has seen the surprise, but hasn&apos;t claimed it yet.</>
                  ) : voucher.surprise_sent_at ? (
                    <>Emailed to <b className="font-medium text-ink">{photoRow?.recipient_email}</b> · not opened yet. If it stays like this for 2 days, we&apos;ll remind you.</>
                  ) : photoRow?.recipient_email ? (
                    <>Salut will email it to <b className="font-medium text-ink">{photoRow.recipient_email}</b>{photoRow.reveal_on ? ` on ${formatDeadline(photoRow.reveal_on)}` : " now"}.</>
                  ) : (
                    <>Give {gift.recipient_name} the link yourself: send it on WhatsApp or print the card. They add their own email, and you confirm it&apos;s them. Or add their email below and Salut sends it.</>
                  )}
                </p>
              </div>
              {photoRow?.pending_at && photoRow.pending_email && !voucher.claimed_at && (
                <div className="flex flex-col gap-4 border border-gold bg-gold-light/30 p-5" role="alert">
                  <div className="flex flex-col gap-1">
                    <span className="label-caps text-gold">Please confirm</span>
                    <span className="font-serif text-[24px] leading-tight">Is this {gift.recipient_name}?</span>
                    <span className="text-[15px] text-muted">
                      Someone opened the surprise and confirmed the email <b className="font-medium break-all text-ink">{maskEmail(photoRow.pending_email)}</b>. The gift unlocks only when you say yes.
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <form action={confirmRecipient}>
                      <input type="hidden" name="gift_id" value={gift.id} />
                      <button type="submit" className={btnPrimary}>Yes, it&apos;s {gift.recipient_name.split(" ")[0]}</button>
                    </form>
                    <form action={rejectRecipient}>
                      <input type="hidden" name="gift_id" value={gift.id} />
                      <button type="submit" className={btnOutline}>No, block it</button>
                    </form>
                  </div>
                  <span className="text-[13px] text-muted">“No” changes the link, so whoever had it can&apos;t open it again. Then send {gift.recipient_name} the new one.</span>
                </div>
              )}
              {flags > 0 && !voucher.claimed_at && (
                <Notice>{flags} {flags === 1 ? "friend says" : "friends say"} this email may be wrong. Please check it.</Notice>
              )}
              {!voucher.claimed_at && (
                <DeliveryForm giftId={gift.id} email={photoRow?.recipient_email ?? ""} revealOn={photoRow?.reveal_on ?? ""} light />
              )}
              <div className="flex flex-wrap items-center gap-3 border-t border-line pt-5">
                <a
                  href={whatsappShareUrl(`${gift.recipient_name}, we have a surprise for you 🥂 Open it here: ${siteUrl()}/surprise/${voucher.reveal_token}`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={btnOutline}
                >
                  <WhatsAppIcon /> Send the surprise on WhatsApp
                </a>
                <Link href={`/g/${gift.slug}/manage/card`} className={btnOutline}>Print a card with QR</Link>
                <Link href={`/surprise/${voucher.reveal_token}?preview=1`} className={btnOutline}>Preview it</Link>
              </div>
              {(voucher.surprise_sent_at || voucher.claimed_at) && (
                <form action={sendNewLink} className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
                  <input type="hidden" name="gift_id" value={gift.id} />
                  <span>Wrong email, or something went wrong?</span>
                  <button type="submit" className="min-h-11 cursor-pointer border-0 bg-transparent p-0 text-left text-sm text-ink underline decoration-line underline-offset-[6px] hover:text-gold">
                    Send a new link (the old one stops working)
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>
      )}

      <div className="grid items-start gap-8 lg:grid-cols-2">
        {/* Who's in */}
        <section aria-labelledby="whos-in" className={card}>
          <div className="flex flex-col gap-2">
            <div className="label-caps text-gold">The group</div>
            <h2 id="whos-in" className="m-0 font-serif text-[28px] leading-[1.1] font-medium md:text-[32px]">Who&apos;s in</h2>
          </div>
          {contributions.length === 0 ? (
            <div className="flex flex-col items-start gap-3 border border-dashed border-line px-5 py-8">
              <p className="m-0 text-sm text-muted">No one yet. Send the link and this list fills up by itself.</p>
              <a href={whatsappShareUrl(invite)} target="_blank" rel="noopener noreferrer" className="text-sm text-ink underline decoration-line underline-offset-[6px] hover:text-gold">
                Share on WhatsApp
              </a>
            </div>
          ) : (
            <ul className="m-0 flex list-none flex-col divide-y divide-line border-y border-line p-0">
              {contributions.map((c) => (
                <li key={c.id} className="flex items-start gap-4 py-4">
                  <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sand font-serif text-[18px] text-forest">
                    {c.contributor_name.charAt(0).toUpperCase()}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="font-medium break-words">{c.contributor_name}</span>
                    {c.note && <span className="font-serif text-[16px] leading-snug text-muted italic">“{c.note}”</span>}
                  </span>
                  <span className="shrink-0 font-medium tabular-nums">{formatUSD(c.amount_cents)}</span>
                </li>
              ))}
            </ul>
          )}
          <p className="m-0 text-xs text-muted">Only you can see these amounts.</p>
        </section>

        {/* Reminder */}
        <section aria-labelledby="nudge" className={card}>
          <CardHead eyebrow="Reminder" title="Nudge the group">A friendly reminder, ready to paste in the group chat.</CardHead>
          <blockquote className="m-0 border-l-2 border-gold-light bg-sand px-5 py-4 text-[15px] leading-relaxed text-ink">{reminder}</blockquote>
          <div className="flex flex-wrap gap-3">
            <a href={whatsappShareUrl(reminder)} target="_blank" rel="noopener noreferrer" className={btnPrimary}>
              <WhatsAppIcon /> Send reminder
            </a>
            <span className="max-sm:w-full max-sm:[&_button]:w-full [&_button]:min-h-11">
              <CopyButton text={reminder} />
            </span>
          </div>
        </section>
      </div>

      {/* Where the surprise goes (before the gift is funded) */}
      {!voucher && (
        <section aria-labelledby="delivery" className={card}>
          <div className="flex flex-col gap-2">
            <div className="label-caps text-gold">Surprise delivery</div>
            <h2 id="delivery" className="m-0 font-serif text-[28px] leading-[1.1] font-medium md:text-[32px]">Where the surprise goes</h2>
            <p className="m-0 text-sm leading-relaxed text-muted">
              {photoRow?.recipient_email
                ? <>When everyone has paid, Salut emails it to <b className="font-medium text-ink">{photoRow.recipient_email}</b>{photoRow.reveal_on ? ` on ${formatDeadline(photoRow.reveal_on)}` : " right away"}. Only that email can claim it.</>
                : <>No email yet: when everyone has paid you&apos;ll get {gift.recipient_name}&apos;s link and a printable card with a QR code to give them yourself. Or add their email and Salut sends it.</>}
            </p>
          </div>
          {flags > 0 && <Notice>{flags} {flags === 1 ? "friend says" : "friends say"} this email may be wrong. Please check it.</Notice>}
          <DeliveryForm giftId={gift.id} email={photoRow?.recipient_email ?? ""} revealOn={photoRow?.reveal_on ?? ""} light />
        </section>
      )}

      {!collecting && shareCard}
    </div>
  );
}
