import { createClient } from "@/lib/supabase/server";
import WishlistHeart from "./WishlistHeart";

// Reads whether the signed-in person already saved this gift. Put it inside <Suspense>.
export default async function WishlistHeartSlot({ itemId, title }: { itemId: string; title: string }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  let saved = false;
  if (user) {
    const { data } = await supabase.from("wishlist_items").select("id").eq("profile_id", user.id).eq("item_id", itemId).maybeSingle();
    saved = !!data;
  }
  return <WishlistHeart itemId={itemId} initialSaved={saved} signedIn={!!user} title={title} />;
}
