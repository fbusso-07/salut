/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import SignInButton from "@/components/SignInButton";

// Right side of the header: Google button, or the signed-in person with their links
export default async function UserMenu() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return <SignInButton />;

  // Only accounts that manage a venue see the Venue panel link
  const { count } = await supabase.from("venues").select("id", { count: "exact", head: true }).eq("owner_id", user.id);

  const name = (user.user_metadata?.full_name as string | undefined) ?? user.email ?? "You";
  const avatar = user.user_metadata?.avatar_url as string | undefined;
  return (
    <div className="flex items-center gap-3 text-sm md:gap-4">
      <Link href="/my-gifts" className="text-ink no-underline hover:text-forest">My gifts</Link>
      {!!count && <Link href="/venue" className="text-ink no-underline hover:text-forest"><span className="md:hidden">Venue</span><span className="hidden md:inline">Venue panel</span></Link>}
      <span className="flex items-center gap-2">
        {avatar && <img src={avatar} alt="" className="h-8 w-8 rounded-full" referrerPolicy="no-referrer" />}
        <span className="hidden sm:inline">{name.split(" ")[0]}</span>
      </span>
      <form action="/auth/signout" method="post">
        <button type="submit" className="cursor-pointer border-0 bg-transparent p-0 text-sm text-muted underline hover:text-ink">Sign out</button>
      </form>
    </div>
  );
}
