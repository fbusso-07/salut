import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import SignInButton from "@/components/SignInButton";

const big = "block border-b border-line py-5 font-serif text-[30px] leading-none text-ink no-underline";

// Account part of the phone menu: My gifts, Settings (and Venue panel) when signed in; otherwise For venues + Sign in
export default async function MobileAccountLinks() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return (
      <>
        <Link href="/venues" className={big}>For venues</Link>
        <SignInButton label="Sign in" className={`${big} w-full cursor-pointer border-x-0 border-t-0 bg-transparent p-0 text-left`} />
      </>
    );
  }
  const { count } = await supabase.from("venues").select("id", { count: "exact", head: true }).eq("owner_id", user.id);
  return (
    <>
      <div className="label-caps mt-10 mb-1 text-muted">My account</div>
      <Link href="/account" className={big}>My account</Link>
      <Link href="/account/gifts" className={big}>My gifts</Link>
      <Link href="/account/settings" className={big}>Settings</Link>
      {!!count && <Link href="/venue" className={big}>Venue panel</Link>}
      <form action="/auth/signout" method="post">
        <button type="submit" className="label-caps mt-6 cursor-pointer border-0 bg-transparent p-0 text-muted">Sign out</button>
      </form>
    </>
  );
}
