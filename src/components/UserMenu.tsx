import { createClient } from "@/lib/supabase/server";
import AccountDropdown, { PersonIcon, MenuIcon } from "@/components/AccountDropdown";

// Desktop account pill (☰ + avatar). Reads the signed-in person; render inside <Suspense>.
export default async function UserMenu() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return <AccountDropdown user={null} />;

  // Only accounts that manage a venue see the Venue panel link
  const { count } = await supabase.from("venues").select("id", { count: "exact", head: true }).eq("owner_id", user.id);

  const name = (user.user_metadata?.full_name as string | undefined) ?? user.email ?? "You";
  const avatar = (user.user_metadata?.avatar_url as string | undefined) ?? null;
  return <AccountDropdown user={{ name, avatar, ownsVenue: !!count }} />;
}

// Same pill shape while the account loads (not interactive yet)
export function UserMenuFallback() {
  return (
    <span aria-hidden="true" className="flex h-[42px] items-center gap-3 rounded-full border border-[color-mix(in_srgb,currentColor_30%,transparent)] py-1 pr-1 pl-3.5 opacity-60">
      <MenuIcon />
      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[color-mix(in_srgb,currentColor_10%,transparent)]">
        <PersonIcon />
      </span>
    </span>
  );
}
