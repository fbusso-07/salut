import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import SignInButton from "@/components/SignInButton";
import AccountDropdown from "@/components/AccountDropdown";

// Right side of the header: a small "Sign in", or the signed-in person's avatar with a compact menu
export default async function UserMenu() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const link = "label-caps hidden text-ink no-underline transition-colors hover:text-gold lg:inline";
  if (!user) {
    return (
      <div className="flex items-center gap-8">
        <Link href="/venues" className={link}>For venues</Link>
        <SignInButton
          label="Sign in"
          className="label-caps cursor-pointer border-0 bg-transparent p-0 text-ink transition-colors hover:text-gold"
        />
      </div>
    );
  }

  // Only accounts that manage a venue see the Venue panel link
  const { count } = await supabase.from("venues").select("id", { count: "exact", head: true }).eq("owner_id", user.id);

  const name = (user.user_metadata?.full_name as string | undefined) ?? user.email ?? "You";
  const avatar = user.user_metadata?.avatar_url as string | undefined;
  // My gifts and Settings stay visible on desktop; the avatar menu keeps them too
  return (
    <div className="flex items-center gap-8">
      <Link href="/account/gifts" className={link}>My gifts</Link>
      <Link href="/account/settings" className={link}>Settings</Link>
      <AccountDropdown name={name} avatar={avatar} ownsVenue={!!count} />
    </div>
  );
}
