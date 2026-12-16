import Link from "next/link";
import DeliveryForm from "./DeliveryForm";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendNewLink } from "./actions";
import { formatBookingDate } from "@/lib/booking";
import { Suspense } from "react";
import Loading from "@/components/Loading";
import { notFound } from "next/navigation";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import AnimatedProgress from "@/components/AnimatedProgress";
import CopyButton from "@/components/CopyButton";
import SignInButton from "@/components/SignInButton";
import RecipientPhotoUploader from "@/components/RecipientPhotoUploader";
import { createClient } from "@/lib/supabase/server";
import { formatUSD } from "@/lib/catalog";
import { siteUrl, suggestedCents, whatsappShareUrl } from "@/lib/gifts";
import { formatDeadline, getGiftBySlug } from "@/lib/giftData";

// Screen 8: organizer panel. Share the link, see who paid (amounts private to the organizer), send reminders.

export const metadata = { title: "Your group gift — Salut" };

export default function ManagePage(props: PageProps<"/g/[slug]/manage">) {
  return (
    <div className="min-h-screen bg-ivory text-ink">
      <SiteHeader />
      <main className="mx-auto w-full max-w-[820px] px-6 pt-2 pb-20">
        <Suspense fallback={<Loading label="Loading…" />}>
          <Manage params={props.params} searchParams={props.searchParams} />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}

type Contribution = { id: string; contributor_name: string; amount_cents: number; note: string | null; created_at: string };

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
      <div className="flex flex-col items-start gap-4 pt-8">
        <h1 className="m-0 font-serif text-[40px] font-medium">Sign in to manage this gift</h1>
        <SignInButton next={`/g/${slug}/manage`} label="Continue with Google" />
      </div>
    );
  }
  if (user.id !== gift.organizer_id) {
    return <p className="pt-8">Only the organizer can see this page. <Link href={`/g/${slug}`}>Open the gift</Link></p>;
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
  const { data: photoRow } = await createAdminClient().from("group_gifts").select("recipient_photo_url, recipient_email, reveal_on, contact_flags").eq("id", gift.id).single();
  const recipientPhoto = photoRow?.recipient_photo_url as string | null;

  const link = `${siteUrl()}/g/${gift.slug}`;
  const each = formatUSD(suggestedCents(gift.goal_cents, gift.expected_people));
  const title = gift.gift_options[0]?.catalog_items.title ?? "a gift";
  const invite = `We're giving ${gift.recipient_name} ${gift.gift_options.length > 1 ? "an unforgettable gift (vote for your favorite!)" : title.toLowerCase()} 🎁 Chip in here, about ${each} each, by ${formatDeadline(gift.deadline)}: ${link}`;
  const reminder = `Quick reminder: we're ${formatUSD(Math.max(gift.goal_cents - raised, 0))} away from ${gift.recipient_name}'s gift. It takes one tap: ${link}`;

  return (
    <div className="flex flex-col gap-8">
      <nav aria-label="Breadcrumb" className="pt-2 text-sm text-muted">
        <ol className="m-0 flex list-none flex-wrap items-center gap-2 p-0">
          <li><Link href="/account" className="text-muted no-underline hover:text-ink">My account</Link></li>
          <li aria-hidden="true">/</li>
          <li><Link href="/account/gifts" className="text-muted no-underline hover:text-ink">My gifts</Link></li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-ink">{gift.recipient_name}</li>
        </ol>
      </nav>
      <header className="flex flex-col gap-2">
        <div className="text-xs font-semibold tracking-[0.24em] text-gold">{isNew ? "YOUR GROUP GIFT IS READY" : "YOUR GROUP GIFT"}</div>
        <h1 className="m-0 font-serif text-[40px] leading-[1.05] font-medium md:text-[48px]">
          {gift.recipient_name}&apos;s {gift.occasion?.toLowerCase() ?? "gift"}
        </h1>
        <p className="m-0 text-muted">
          {gift.gift_options.map((o) => o.catalog_items.title).join(" · ")} · collecting until {formatDeadline(gift.deadline)}
        </p>
      </header>

      <AnimatedProgress raised={raised} goal={gift.goal_cents} paidCount={paidCount} people={gift.expected_people} />

      {voucher && (
        <section className="flex flex-col gap-4 bg-forest p-6 text-ivory">
          <div className="text-xs font-semibold tracking-[0.24em] text-gold-light">FULLY FUNDED 🎉</div>
          <h2 className="m-0 font-serif text-[30px] font-medium">Send {gift.recipient_name} the surprise</h2>
          <p className="m-0 text-[#D3DDD6]">
            {(voucher.catalog_items as unknown as { title: string } | null)?.title} · code <b className="font-mono text-ivory">{voucher.code}</b>
            {voucher.extra_credit_cents > 0 && <> · + {formatUSD(voucher.extra_credit_cents)} extra credit</>}
            {voucher.booking_at && <> · booked for {formatBookingDate(voucher.booking_at)}</>}
          </p>
          <div className="flex flex-wrap items-center gap-4 rounded bg-ivory p-4 text-ink">
            {recipientPhoto ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={recipientPhoto} alt={gift.recipient_name} className="h-16 w-16 rounded-full object-cover" />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-sand font-serif text-[28px]">{gift.recipient_name.charAt(0)}</div>
            )}
            <div className="flex flex-col gap-1">
              <span className="text-sm">Add a photo of {gift.recipient_name}: it opens the surprise page.</span>
              <RecipientPhotoUploader giftId={gift.id} hasPhoto={!!recipientPhoto} />
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href={whatsappShareUrl(`${gift.recipient_name}, we have a surprise for you 🥂 Open it here: ${siteUrl()}/surprise/${voucher.reveal_token}`)}
              target="_blank" rel="noopener noreferrer"
              className="rounded-full bg-ivory px-5 py-3 text-sm text-forest no-underline hover:bg-white"
            >
              Send the surprise on WhatsApp
            </a>
            <Link href={`/surprise/${voucher.reveal_token}?preview=1`} className="rounded-full border border-ivory px-5 py-3 text-sm text-ivory no-underline">Preview it</Link>
          </div>
          <div className="flex flex-col gap-3 rounded border border-ivory/30 p-4 text-sm">
            <div>
              {voucher.claimed_at ? (
                <b>🔒 Claimed ✓ {gift.recipient_name} confirmed the code sent to their email. Only their phone can use it.</b>
              ) : voucher.surprise_opened_at ? (
                <>Opened ✓ {gift.recipient_name} has seen the surprise, but hasn&apos;t claimed it yet.</>
              ) : voucher.surprise_sent_at ? (
                <>Emailed to {photoRow?.recipient_email} · <b>not opened yet</b>. If it stays like this for 2 days, we&apos;ll remind you.</>
              ) : photoRow?.recipient_email ? (
                <>Salut will email it to {photoRow.recipient_email}{photoRow.reveal_on ? ` on ${formatDeadline(photoRow.reveal_on)}` : " now"}.</>
              ) : (
                <>Add {gift.recipient_name}&apos;s email so Salut can send it, and so only they can claim it:</>
              )}
            </div>
            {(photoRow?.contact_flags ?? 0) > 0 && !voucher.claimed_at && (
              <div className="rounded bg-gold-light/20 p-3">⚠ {photoRow!.contact_flags} {photoRow!.contact_flags === 1 ? "friend says" : "friends say"} this email may be wrong. Please check it.</div>
            )}
            {!voucher.claimed_at && (
              <DeliveryForm giftId={gift.id} email={photoRow?.recipient_email ?? ""} revealOn={photoRow?.reveal_on ?? ""} />
            )}
            {(voucher.surprise_sent_at || voucher.claimed_at) && (
              <form action={sendNewLink} className="flex flex-wrap items-center gap-3">
                <input type="hidden" name="gift_id" value={gift.id} />
                <span>Wrong email, or something went wrong?</span>
                <button type="submit" className="cursor-pointer border-0 bg-transparent p-0 text-sm text-gold-light underline">Send a new link (the old one stops working)</button>
              </form>
            )}
          </div>
        </section>
      )}

      {!voucher && (
        <section className="flex flex-col gap-3 border border-line bg-white p-6 text-sm">
          <h2 className="m-0 font-serif text-[28px] font-medium">Where the surprise goes</h2>
          <p className="m-0 text-muted">
            {photoRow?.recipient_email
              ? <>When everyone has paid, Salut emails it to <b className="text-ink">{photoRow.recipient_email}</b>{photoRow.reveal_on ? ` on ${formatDeadline(photoRow.reveal_on)}` : " right away"}. Only that email can claim it.</>
              : <>Add {gift.recipient_name}&apos;s email: Salut sends the surprise there, and only that email can claim it.</>}
          </p>
          {(photoRow?.contact_flags ?? 0) > 0 && (
            <div className="rounded bg-gold-light/30 p-3">⚠ {photoRow!.contact_flags} {photoRow!.contact_flags === 1 ? "friend says" : "friends say"} this email may be wrong. Please check it.</div>
          )}
          <DeliveryForm giftId={gift.id} email={photoRow?.recipient_email ?? ""} revealOn={photoRow?.reveal_on ?? ""} light />
        </section>
      )}

      <section className="flex flex-col gap-4 border border-line bg-white p-6">
        <h2 className="m-0 font-serif text-[28px] font-medium">Share one link</h2>
        <div className="break-all rounded bg-sand px-4 py-3 font-mono text-sm">{link}</div>
        <div className="flex flex-wrap gap-3">
          <a href={whatsappShareUrl(invite)} target="_blank" rel="noopener noreferrer" className="rounded-full bg-forest px-5 py-3 text-sm text-ivory no-underline hover:bg-ink">
            Send on WhatsApp
          </a>
          <CopyButton text={link} label="Copy link" />
          <Link href={`/g/${gift.slug}`} className="rounded-full border border-line px-5 py-3 text-sm text-ink no-underline">See what friends see</Link>
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="m-0 font-serif text-[28px] font-medium">Who&apos;s in</h2>
        {contributions.length === 0 ? (
          <p className="m-0 text-muted">No one yet. Send the link and this list fills up by itself.</p>
        ) : (
          <ul className="m-0 flex list-none flex-col divide-y divide-line border border-line bg-white p-0">
            {contributions.map((c) => (
              <li key={c.id} className="flex justify-between gap-4 px-5 py-3">
                <span>
                  {c.contributor_name}
                  {c.note && <span className="block text-sm text-muted">“{c.note}”</span>}
                </span>
                <span className="font-medium">{formatUSD(c.amount_cents)}</span>
              </li>
            ))}
          </ul>
        )}
        <p className="m-0 text-xs text-muted">Only you can see these amounts.</p>
      </section>

      <section className="flex flex-col gap-3 border border-line bg-white p-6">
        <h2 className="m-0 font-serif text-[28px] font-medium">Nudge the group</h2>
        <p className="m-0 text-sm text-muted">A friendly reminder, ready to paste in the group chat.</p>
        <div className="rounded bg-sand px-4 py-3 text-sm">{reminder}</div>
        <div className="flex gap-3">
          <a href={whatsappShareUrl(reminder)} target="_blank" rel="noopener noreferrer" className="rounded-full bg-forest px-5 py-3 text-sm text-ivory no-underline hover:bg-ink">Send reminder</a>
          <CopyButton text={reminder} />
        </div>
      </section>
    </div>
  );
}
