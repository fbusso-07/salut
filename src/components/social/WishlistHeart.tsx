"use client";

import { useState, useTransition } from "react";
import { usePathname } from "next/navigation";
import { toggleWishlist } from "./actions";
import { toast } from "@/lib/toast";

// ♡ Save to my wishlist. Signed-out visitors are sent to Google sign-in and come back to this page.
export default function WishlistHeart({ itemId, initialSaved, signedIn, title }: { itemId: string; initialSaved: boolean; signedIn: boolean; title: string }) {
  const pathname = usePathname();
  const [saved, setSaved] = useState(initialSaved);
  const [pop, setPop] = useState(0);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  async function signIn() {
    // Loaded on tap: keeps the Supabase library (≈250 KB) out of every page's first load
    const { createClient } = await import("@/lib/supabase/client");
    await createClient().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(pathname || "/")}` },
    });
  }

  function onClick() {
    if (!signedIn) return void signIn();
    const next = !saved;
    setSaved(next); // optimistic
    setError("");
    if (next) setPop((n) => n + 1);
    startTransition(async () => {
      const r = await toggleWishlist(itemId, next);
      if (r.error === "signin") return void signIn();
      setSaved(r.saved);
      if (r.error) setError(r.error);
      else toast(r.saved ? "Saved to your wishlist ♡" : "Removed from your wishlist");
    });
  }

  return (
    <span className="inline-flex flex-col items-center">
      <button
        type="button"
        onClick={onClick}
        disabled={pending}
        aria-pressed={saved}
        aria-label={saved ? `Remove ${title} from my wishlist` : `Save ${title} to my wishlist`}
        title={saved ? "In your wishlist" : "Save to my wishlist"}
        className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-line bg-white text-forest hover:border-forest disabled:cursor-wait"
      >
        <svg key={pop} viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" className={pop ? "heart-pop" : undefined}>
          <path
            d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 8 3.4 4.5 6.9 4.5c2.1 0 3.6 1.2 5.1 3 1.5-1.8 3-3 5.1-3 3.5 0 5.5 3.5 4.2 6.8-1.8 4.6-9.3 9.2-9.3 9.2z"
            fill={saved ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      {error && <span className="mt-1 text-xs text-red-800" role="alert">{error}</span>}
    </span>
  );
}
