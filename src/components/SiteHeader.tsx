import Link from "next/link";
import { Suspense } from "react";
import UserMenu from "@/components/UserMenu";

const LINKS = [
  ["/gifts?kind=experience", "Experiences"],
  ["/gifts?kind=product", "Gifts to keep"],
  ["/#how", "How it works"],
  ["/#venues", "For venues"],
] as const;

// Desktop: logo, links and account in one row.
// Phone: logo + account on top, links in one row below that can scroll sideways.
export default function SiteHeader() {
  return (
    <header className="mx-auto w-full max-w-[1240px] px-5 pt-5 pb-3 md:px-8 md:py-7">
      <div className="flex items-center justify-between gap-5">
        <Link href="/" className="font-serif text-[26px] font-semibold tracking-[0.28em] text-ink no-underline md:text-[30px]">
          SALUT
        </Link>
        <nav className="flex items-center gap-7 text-sm">
          {LINKS.map(([href, label]) => (
            <Link key={href} href={href} className="hidden text-ink no-underline hover:text-forest md:inline">{label}</Link>
          ))}
          <Suspense fallback={<span className="w-[120px]" />}>
            <UserMenu />
          </Suspense>
        </nav>
      </div>
      <nav className="-mx-5 mt-3 flex gap-6 overflow-x-auto px-5 pb-1 text-sm whitespace-nowrap md:hidden">
        {LINKS.map(([href, label]) => (
          <Link key={href} href={href} className="text-ink no-underline">{label}</Link>
        ))}
      </nav>
    </header>
  );
}
