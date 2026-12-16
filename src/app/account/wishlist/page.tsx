import Link from "next/link";
import { Suspense } from "react";
import { getAccount } from "../data";
import { getWishlist } from "@/lib/socialData";
import { WishlistCard } from "@/components/social/ui";
import { removeFromWishlist } from "@/components/social/actions";

// My wishlist: the experiences I saved with the heart. Friends see it on my public profile.

export const metadata = { title: "My wishlist — Salut" };

export default function WishlistPage() {
  return (
    <div className="flex flex-col gap-10 md:gap-12">
      <header className="flex flex-col gap-4">
        <div className="label-caps text-gold">My wishlist</div>
        <h1 className="m-0 font-serif text-[40px] leading-[1.02] font-medium md:text-[60px]">Things I&apos;d love</h1>
        <p className="m-0 max-w-[520px] text-[16px] leading-relaxed text-muted">Save experiences with the heart so friends know exactly what to give you.</p>
      </header>
      <Suspense fallback={<GridSkeleton />}>
        <Wishlist />
      </Suspense>
    </div>
  );
}

async function Wishlist() {
  const { user } = await getAccount();
  if (!user) return null; // the layout shows the sign-in prompt
  const items = await getWishlist(user.id);

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 border border-line bg-white px-6 py-16 text-center md:py-20">
        <span aria-hidden="true" className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-sand text-forest">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
            <path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 8 3.4 4.5 6.9 4.5c2.1 0 3.6 1.2 5.1 3 1.5-1.8 3-3 5.1-3 3.5 0 5.5 3.5 4.2 6.8-1.8 4.6-9.3 9.2-9.3 9.2z" />
          </svg>
        </span>
        <p className="m-0 font-serif text-[30px] leading-tight">Your wishlist is empty</p>
        <p className="m-0 max-w-[400px] text-[15px] leading-relaxed text-muted">Tap the heart on any experience in the catalog to save it here.</p>
        <Link href="/gifts" className="btn-primary mt-2">Browse the catalog</Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-10">
      <ul className="m-0 grid list-none grid-cols-2 gap-x-3 gap-y-10 p-0 md:gap-x-5 xl:grid-cols-3">
        {items.map((w) => (
          <WishlistCard
            key={w.id}
            item={w.item}
            overlay={
              <form action={removeFromWishlist}>
                <input type="hidden" name="item_id" value={w.item.id} />
                <button
                  type="submit"
                  aria-label={`Remove ${w.item.title} from my wishlist`}
                  title="Remove from my wishlist"
                  className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border-0 bg-ivory/95 text-forest shadow-[0_1px_8px_rgba(20,20,20,0.12)] transition-colors hover:bg-white hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                >
                  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                    <path
                      d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 8 3.4 4.5 6.9 4.5c2.1 0 3.6 1.2 5.1 3 1.5-1.8 3-3 5.1-3 3.5 0 5.5 3.5 4.2 6.8-1.8 4.6-9.3 9.2-9.3 9.2z"
                      fill="currentColor"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </form>
            }
          />
        ))}
      </ul>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-line pt-8">
        <Link href="/gifts" className="btn-outline">Add from the catalog</Link>
        <Link href="/account" className="text-[14px] text-forest underline decoration-line underline-offset-4 hover:decoration-forest">Share my wishlist from My profile</Link>
      </div>
    </div>
  );
}

function GridSkeleton() {
  return (
    <div role="status" className="grid grid-cols-2 gap-x-3 gap-y-10 md:gap-x-5 xl:grid-cols-3">
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex flex-col gap-3">
          <div className="aspect-[4/5] animate-pulse bg-sand" />
          <div className="h-3 w-20 animate-pulse rounded bg-sand" />
          <div className="h-6 w-3/4 animate-pulse rounded bg-sand" />
        </div>
      ))}
      <span className="sr-only">Loading your wishlist…</span>
    </div>
  );
}
