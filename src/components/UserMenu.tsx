import { createClient } from "@/lib/supabase/server";
import SignInButton from "@/components/SignInButton";
import AccountDropdown from "@/components/AccountDropdown";

// Right side of the header: a small "Sign in", or the signed-in person's avatar with a compact menu
export default async function UserMenu() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return (
      <SignInButton
        label="Sign in"
        className="label-caps cursor-pointer border-0 bg-transparent p-0 text-ink transition-colors hover:text-gold"
      />
    );
  }

  // Only accounts that manage a venue see the Venue panel link
  const { count } = await supabase.from("venues").select("id", { count: "exact", head: true }).eq("owner_id", user.id);

  const name = (user.user_metadata?.full_name as string | undefined) ?? user.email ?? "You";
  const avatar = user.user_metadata?.avatar_url as string | undefined;
  return <AccountDropdown name={name} avatar={avatar} ownsVenue={!!count} />;
}
