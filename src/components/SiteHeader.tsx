import Link from "next/link";
import { Suspense } from "react";
import UserMenu, { UserMenuFallback } from "@/components/UserMenu";
import MobileMenu from "@/components/MobileMenu";
import MobileAccountLinks from "@/components/MobileAccountLinks";
import HeaderShell from "@/components/HeaderShell";

const LEFT = [
  { href: "/gifts?kind=experience", label: "Experiences" },
  { href: "/gifts?kind=product", label: "To keep" },
  { href: "/occasions", label: "Occasions" },
  { href: "/teams", label: "For teams" },
];

// Phone menu: secondary links only (the bottom tab bar covers Home, Explore, Wishlist, My gifts, Profile)
const PHONE_LINKS = [
  { href: "/how-it-works", label: "How it works" },
  { href: "/occasions", label: "Occasions" },
  { href: "/teams", label: "For teams" },
  { href: "/quiz", label: "Concierge" },
  { href: "/redeem", label: "Got a Salut gift?" },
  { href: "/venues", label: "For venues" },
  { href: "/how-it-works#guarantee", label: "The Salut Guarantee" },
];

const navLink = "whitespace-nowrap label-caps no-underline opacity-100 transition-opacity hover:opacity-60";

// Forest guarantee bar, then a sticky header with the SALUT wordmark centered.
// Desktop (lg+): shop links left; How it works + the account pill right.
// Phone: menu button left (secondary links), wordmark centered; the account lives in the bottom tab bar.
// `overlay` (Home only): transparent over the hero until the page scrolls.
export default function SiteHeader({ overlay = false }: { overlay?: boolean }) {
  return (
    <>
      <div className="bg-forest text-ivory">
        <Link
          href="/how-it-works#guarantee"
          className="mx-auto block max-w-[1240px] truncate px-5 py-2 text-center text-[11px] sm:py-2.5 leading-snug tracking-[0.08em] text-ivory no-underline hover:text-gold-light md:text-xs"
        >
          <b className="font-medium">Salut Guarantee:</b>{" "}
          <span className="sm:hidden">money back if it doesn&apos;t happen</span>
          <span className="hidden sm:inline">if the gift doesn&apos;t happen, everyone gets their money back.</span>
        </Link>
      </div>
      <HeaderShell overlay={overlay}>
        <div className="mx-auto grid h-16 max-w-[1240px] grid-cols-[1fr_auto_1fr] items-center gap-4 px-5 md:h-[84px] md:px-8">
          <div className="flex items-center">
            <MobileMenu links={PHONE_LINKS}>
              <Suspense fallback={null}>
                <MobileAccountLinks />
              </Suspense>
            </MobileMenu>
            <nav aria-label="Shop" className="hidden items-center gap-6 xl:gap-8 lg:flex">
              {LEFT.map((l) => (
                <Link key={l.href} href={l.href} className={navLink}>
                  {l.label}
                </Link>
              ))}
            </nav>
          </div>

          <Link
            href="/"
            aria-label="Salut, home"
            className="pl-[0.3em] font-serif text-[24px] leading-none font-semibold tracking-[0.3em] no-underline md:text-[32px]"
          >
            SALUT
          </Link>

          <div className="flex items-center justify-end gap-5 lg:gap-7">
            <Link href="/gifts?focus=search#search" aria-label="Search gifts" className="inline-flex h-11 w-11 items-center justify-center rounded-full no-underline transition-opacity hover:opacity-60 lg:-mr-3">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-3.5-3.5" />
              </svg>
            </Link>
            <Link href="/how-it-works" className={`${navLink} hidden lg:inline`}>
              How it works
            </Link>
            <div className="hidden lg:block">
              <Suspense fallback={<UserMenuFallback />}>
                <UserMenu />
              </Suspense>
            </div>
          </div>
        </div>
      </HeaderShell>
    </>
  );
}
