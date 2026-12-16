import Link from "next/link";
import { Suspense } from "react";
import Loading from "@/components/Loading";
import { getAccount } from "../data";
import { getWishlist } from "@/lib/socialData";
import { WishlistRow } from "@/components/social/ui";
import { removeFromWishlist } from "@/components/social/actions";

// My wishlist: the experiences I saved with ♡. Friends see it on my public profile.

export const metadata = { title: "My wishlist — Salut" };

export default function WishlistPage() {
  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-3">
        <div className="text-xs font-semibold tracking-[0.24em] text-gold">MY WISHLIST</div>
        <h1 className="m-0 font-serif text-[40px] leading-[1.05] font-medium md:text-[52px]">Things I&apos;d love</h1>
        <p className="m-0 max-w-[520px] leading-normal text-muted">Save experiences with ♡ so friends know exactly what to give you.</p>
      </header>
      <Suspense fallback={<Loading label="Loading your wishlist…" />}>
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
      <div className="flex flex-col items-start gap-3 border border-dashed border-line bg-white/60 p-8">
        <p className="m-0 font-serif text-[24px] leading-tight">Your wishlist is empty</p>
        <p className="m-0 max-w-[440px] text-sm text-muted">Tap ♡ on any experience in the catalog to save it here.</p>
        <Link href="/gifts" className="rounded-full bg-forest px-6 py-3 text-sm text-ivory no-underline hover:bg-ink">Add from the catalog</Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <ul className="m-0 list-none border border-line bg-white px-5 py-1">
        {items.map((w) => (
          <WishlistRow
            key={w.id}
            item={w.item}
            action={
              <form action={removeFromWishlist}>
                <input type="hidden" name="item_id" value={w.item.id} />
                <button type="submit" className="cursor-pointer border-0 bg-transparent p-0 text-sm text-muted underline-offset-4 hover:text-ink hover:underline">Remove</button>
              </form>
            }
          />
        ))}
      </ul>
      <Link href="/gifts" className="w-fit text-sm text-forest underline-offset-4 hover:underline">+ Add from the catalog</Link>
    </div>
  );
}
