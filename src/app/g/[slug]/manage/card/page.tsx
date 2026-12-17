import Link from "next/link";
import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import QRCode from "qrcode";
import { createClient } from "@/lib/supabase/server";
import { getGiftBySlug } from "@/lib/giftData";
import { siteUrl } from "@/lib/gifts";
import PrintButton from "./PrintButton";

// A card the organizer prints (or screenshots) and hands over: the recipient scans the QR code to open the surprise.
// Only the organizer can see it, because the QR is the secret link. No amounts, just the names of the friends.

export const metadata = { title: "Gift card — Salut", robots: { index: false } };

export default function CardPage(props: PageProps<"/g/[slug]/manage/card">) {
  return (
    <main className="min-h-screen bg-sand px-5 py-10 text-ink print:bg-white print:p-0">
      <Suspense fallback={null}>
        <Card params={props.params} />
      </Suspense>
    </main>
  );
}

async function Card({ params }: { params: PageProps<"/g/[slug]/manage/card">["params"] }) {
  const { slug } = await params;
  const data = await getGiftBySlug(slug);
  if (!data) notFound();
  const { gift } = data;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || user.id !== gift.organizer_id) redirect(`/g/${slug}/manage`);

  // Security rules let only the organizer read the voucher and the friends' names here
  const [{ data: voucher }, { data: paid }] = await Promise.all([
    supabase.from("vouchers").select("reveal_token").eq("gift_id", gift.id).maybeSingle(),
    supabase.from("contributions").select("contributor_name").eq("gift_id", gift.id).eq("status", "paid").order("created_at"),
  ]);
  if (!voucher) redirect(`/g/${slug}/manage`);

  const url = `${siteUrl()}/surprise/${voucher.reveal_token}`;
  const qr = await QRCode.toString(url, { type: "svg", margin: 0, color: { dark: "#1f3a2e", light: "#00000000" } });
  const names = [...new Set((paid ?? []).map((p) => p.contributor_name.split(" ")[0]).filter(Boolean))];
  const from = names.length <= 1 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
  const first = gift.recipient_name.split(" ")[0];

  return (
    <div className="mx-auto flex max-w-[560px] flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link href={`/g/${slug}/manage`} className="label-caps inline-flex min-h-11 items-center text-muted no-underline hover:text-ink">← Back to my gift</Link>
        <PrintButton />
      </div>

      <article className="flex flex-col items-center gap-7 border border-gold bg-ivory px-8 py-12 text-center shadow-[0_20px_60px_-30px_rgba(0,0,0,0.35)] print:shadow-none md:px-14 md:py-16">
        <div className="font-serif text-[22px] tracking-[0.35em]">SALUT</div>
        <div className="h-px w-16 bg-gold" />
        <div className="flex flex-col gap-3">
          <div className="label-caps text-gold">A surprise for</div>
          <h1 className="m-0 font-serif text-[48px] leading-[1.02] font-medium md:text-[60px]">{gift.recipient_name}</h1>
          {from && <p className="m-0 text-[16px] text-muted">With love from {from}</p>}
        </div>
        <div className="h-[220px] w-[220px] [&>svg]:h-full [&>svg]:w-full" role="img" aria-label="QR code that opens the surprise" dangerouslySetInnerHTML={{ __html: qr }} />
        <div className="flex flex-col gap-2">
          <p className="m-0 font-serif text-[22px]">Scan to open your gift</p>
          <p className="m-0 max-w-[360px] text-[14px] leading-relaxed text-muted">
            Point your phone&apos;s camera at the code. To keep it safe, you&apos;ll add your email and confirm a code we send there.
          </p>
        </div>
        <div className="label-caps text-[10px] text-muted">Gifted together · Maison Salut</div>
      </article>

      <p className="m-0 text-center text-[13px] leading-relaxed text-muted print:hidden">
        This QR is {first}&apos;s private link: give it only to {first}. If it ends up with someone else, you&apos;ll be asked to confirm before anything unlocks, and you can block it.
      </p>
    </div>
  );
}
