import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-ivory text-ink">
      <SiteHeader />
      <main className="section-wrap flex grow flex-col items-center justify-center py-20 text-center md:py-32">
        <div className="flex max-w-[640px] flex-col items-center gap-6">
          <span aria-hidden="true" className="font-serif text-[88px] leading-none text-gold md:text-[120px]">404</span>
          <div className="label-caps text-gold">Page not found</div>
          <h1 className="m-0 font-serif text-[40px] leading-[1.05] font-medium md:text-[60px]">This page isn&apos;t on the guest list.</h1>
          <p className="m-0 max-w-[460px] text-[16px] leading-relaxed text-muted">
            The link may be incomplete, or the gift may have changed. Check the link you received, or start again from the collection.
          </p>
          <div className="mt-3 flex w-full flex-col items-center gap-3 sm:w-auto sm:flex-row">
            <Link href="/gifts" className="btn-primary w-full sm:w-auto">See the collection</Link>
            <Link href="/" className="btn-outline w-full sm:w-auto">Go home</Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
