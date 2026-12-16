import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-ivory text-ink">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-[720px] grow flex-col items-start justify-center gap-5 px-6 py-20">
        <div className="text-xs font-semibold tracking-[0.24em] text-gold">PAGE NOT FOUND</div>
        <h1 className="m-0 font-serif text-[52px] leading-[1.05] font-medium">This page isn&apos;t on the guest list.</h1>
        <p className="m-0 text-muted">The link may be incomplete or the gift may have changed. Check the link you received, or start from the collection.</p>
        <div className="flex flex-wrap gap-3">
          <Link href="/gifts" className="rounded-full bg-forest px-7 py-4 text-ivory no-underline hover:bg-ink">See the collection</Link>
          <Link href="/" className="rounded-full border border-ink px-7 py-4 text-ink no-underline hover:bg-ink hover:text-ivory">Go home</Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
