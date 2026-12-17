import Link from "next/link";
import { Suspense } from "react";
import { getAdmin } from "@/lib/admin";

// "Salut for Venues": the business side has its own dark header, like Airbnb Host or Uber Eats Manager,
// so a venue always knows it is in its workspace and not in the shop.
const link = "inline-flex min-h-[44px] items-center text-[13px] tracking-[0.04em] text-ivory/80 no-underline transition-colors hover:text-ivory focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-light";

async function SignOut() {
  const { user, isAdmin } = await getAdmin();
  if (!user) return null;
  return (
    <>
    {isAdmin && <Link href="/admin" className={link}>Team</Link>}
    <form action="/auth/signout" method="post">
      <button type="submit" className={`${link} cursor-pointer border-0 bg-transparent p-0`}>Sign out</button>
    </form>
    </>
  );
}

export default function VenueHeader() {
  return (
    <header className="bg-forest text-ivory">
      <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-4 px-5 py-3 md:px-8 md:py-4">
        <Link href="/venue" aria-label="Salut for Venues, panel home" className="flex items-baseline gap-2.5 text-ivory no-underline">
          <span className="font-serif text-[22px] tracking-[0.32em] md:text-[26px]">SALUT</span>
          <span className="label-caps text-gold-light">for Venues</span>
        </Link>
        <nav aria-label="Venue links" className="flex items-center gap-4 md:gap-7">
          <Link href="/" className={link}>
            <span className="sm:hidden">Shop</span>
            <span className="hidden sm:inline">Visit Salut ↗</span>
          </Link>
          <a href="mailto:hello@maisonsalut.com?subject=Venue%20help" className={`${link} hidden sm:inline-flex`}>Help</a>
          <Suspense fallback={null}>
            <SignOut />
          </Suspense>
        </nav>
      </div>
    </header>
  );
}

export function VenueFooter() {
  return (
    <footer className="border-t border-line bg-ivory">
      <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-3 px-5 py-6 text-[13px] text-muted md:px-8">
        <span>© 2026 Maison Salut · Salut for Venues</span>
        <span className="flex gap-5">
          <Link href="/venues" className="text-muted no-underline hover:text-ink">How it works for venues</Link>
          <Link href="/terms" className="text-muted no-underline hover:text-ink">Terms</Link>
          <Link href="/privacy" className="text-muted no-underline hover:text-ink">Privacy</Link>
        </span>
      </div>
    </footer>
  );
}
