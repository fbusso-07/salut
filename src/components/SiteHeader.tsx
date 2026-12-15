import Link from "next/link";
import { Suspense } from "react";
import UserMenu from "@/components/UserMenu";

export default function SiteHeader() {
  return (
    <header className="mx-auto flex w-full max-w-[1240px] flex-wrap items-center justify-between gap-5 px-8 py-7">
      <Link href="/" className="font-serif text-[30px] font-semibold tracking-[0.28em] text-ink no-underline">
        SALUT
      </Link>
      <nav className="flex flex-wrap items-center gap-7 text-sm">
        <Link href="/gifts?kind=experience" className="text-ink no-underline hover:text-forest">Experiences</Link>
        <Link href="/gifts?kind=product" className="text-ink no-underline hover:text-forest">Gifts to keep</Link>
        <Link href="/#how" className="text-ink no-underline hover:text-forest">How it works</Link>
        <Link href="/#venues" className="text-ink no-underline hover:text-forest">For venues</Link>
        <Suspense fallback={<span className="w-[150px]" />}>
          <UserMenu />
        </Suspense>
      </nav>
    </header>
  );
}
