import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import SignInButton from "@/components/SignInButton";

const big = "block border-b border-line py-5 font-serif text-[30px] leading-none text-ink no-underline";

// Account part of the phone menu. The tab bar already has Wishlist, My gifts and Profile,
// so this only adds Venue panel (owners) and Sign in / Sign out.
export default async function MobileAccountLinks() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return (
      <div className="mt-10">
        <SignInButton label="Sign in" className="btn-primary w-full cursor-pointer border-0" />
      </div>
    );
  }
  const { count } = await supabase.from("venues").select("id", { count: "exact", head: true }).eq("owner_id", user.id);
  return (
    <>
      {!!count && (
        <Link href="/venue" className={big}>
          Venue panel
        </Link>
      )}
      <form action="/auth/signout" method="post" className="mt-10">
        <button type="submit" className="label-caps cursor-pointer border-0 bg-transparent p-0 text-muted hover:text-ink">
          Sign out
        </button>
      </form>
    </>
  );
}
