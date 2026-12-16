import Link from "next/link";
import { Suspense } from "react";
import UserMenu from "@/components/UserMenu";
import MobileMenu from "@/components/MobileMenu";
import MobileAccountLinks from "@/components/MobileAccountLinks";

const LEFT = [
  { href: "/", label: "Home" },
  { href: "/gifts?kind=experience", label: "Experiences" },
  { href: "/gifts?kind=product", label: "Gifts" },
  { href: "/quiz", label: "Concierge" },
];
const RIGHT = [{ href: "/how-it-works", label: "How it works" }];

const navLink = "label-caps text-ink no-underline transition-colors hover:text-gold";

// Announcement bar, then a sticky header with the SALUT wordmark centered.
// Desktop (lg+): links left and right of the wordmark. Phone/tablet: menu button left, account right.
export default function SiteHeader() {
  return (
    <>
      <div className="bg-forest text-ivory">
        <Link
          href="/how-it-works#guarantee"
          className="mx-auto block max-w-[1240px] px-5 py-2.5 text-center text-[11px] leading-snug tracking-[0.08em] text-ivory no-underline hover:text-gold-light md:text-xs"
        >
          <b className="font-medium">Salut Guarantee:</b> if the gift doesn&apos;t happen, everyone gets their money back.
        </Link>
      </div>
      <header className="sticky top-0 z-40 border-b border-line bg-ivory">
        <div className="mx-auto grid h-16 max-w-[1240px] grid-cols-[1fr_auto_1fr] items-center gap-4 px-5 md:h-[84px] md:px-8">
          <div className="flex items-center">
            <MobileMenu links={[...LEFT, ...RIGHT]}>
              <Suspense fallback={null}>
                <MobileAccountLinks />
              </Suspense>
            </MobileMenu>
            <nav aria-label="Shop" className="hidden items-center gap-8 lg:flex">
              {LEFT.map((l) => (
                <Link key={l.href} href={l.href} className={navLink}>{l.label}</Link>
              ))}
            </nav>
          </div>

          <Link
            href="/"
            aria-label="Salut, home"
            className="pl-[0.3em] font-serif text-[24px] leading-none font-semibold tracking-[0.3em] text-ink no-underline md:text-[32px]"
          >
            SALUT
          </Link>

          <div className="flex items-center justify-end gap-8">
            <nav aria-label="About" className="hidden items-center gap-8 lg:flex">
              {RIGHT.map((l) => (
                <Link key={l.href} href={l.href} className={navLink}>{l.label}</Link>
              ))}
            </nav>
            <Suspense fallback={<span className="inline-block h-8 w-14" />}>
              <UserMenu />
            </Suspense>
          </div>
        </div>
      </header>
    </>
  );
}
