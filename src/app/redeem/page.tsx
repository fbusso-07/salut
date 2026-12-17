import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import RedeemForm from "./RedeemForm";

export const metadata = { title: "Got a Salut gift? — Salut", description: "Open your Salut surprise, or get the link sent again." };

// "Got a voucher?" like Virgin Experience Gifts, adapted: Salut gifts open from a private link, so this page helps
// the birthday person find it again, and sends venues to their panel to check a code.
export default function RedeemPage() {
  return (
    <div className="flex min-h-screen flex-col bg-ivory text-ink">
      <SiteHeader />
      <main className="section-wrap grid flex-1 grid-cols-1 gap-12 py-14 md:py-20 lg:grid-cols-[1.2fr_1fr] lg:gap-20">
        <div className="flex flex-col gap-6">
          <div className="label-caps text-gold">Got a Salut gift?</div>
          <h1 className="m-0 font-serif text-[42px] leading-[1.03] font-medium md:text-[64px]">Your friends have a surprise for you.</h1>
          <p className="m-0 max-w-[520px] text-[17px] leading-relaxed text-muted">
            Your gift opens from the private link we emailed you (your friends may have sent it on WhatsApp too). Can&apos;t find it? Type your email and we&apos;ll send it again.
          </p>
          <div className="max-w-[560px] rounded-[24px] border border-line bg-white p-6 md:p-8">
            <RedeemForm />
            <p className="mt-4 mb-0 text-[13px] text-muted">For your safety, we only send the link to the email your friends used for you.</p>
          </div>
        </div>
        <aside className="flex flex-col gap-4 self-start rounded-[24px] bg-forest p-7 text-ivory md:p-9">
          <div className="label-caps text-gold-light">For venues</div>
          <p className="m-0 font-serif text-[28px] leading-[1.15]">A guest showed you a Salut ticket?</p>
          <p className="m-0 text-[15px] leading-relaxed text-ivory/80">Check the code and mark it as used from your Venue panel.</p>
          <Link href="/venue" className="mt-2 inline-flex items-center justify-center self-start rounded-full bg-ivory px-6 py-3 text-[14px] font-medium text-forest no-underline hover:bg-white">
            Check a code
          </Link>
        </aside>
      </main>
      <SiteFooter />
    </div>
  );
}
