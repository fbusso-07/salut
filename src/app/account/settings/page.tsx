import { Suspense } from "react";
import Loading from "@/components/Loading";
import { getAccount } from "../data";
import SettingsForm from "./SettingsForm";

export const metadata = { title: "Settings — Salut" };

export default function SettingsPage() {
  return (
    <div className="flex max-w-[640px] flex-col gap-8">
      <header className="flex flex-col gap-3">
        <div className="text-xs font-semibold tracking-[0.24em] text-gold">MY ACCOUNT</div>
        <h1 className="m-0 font-serif text-[40px] leading-[1.05] font-medium md:text-[52px]">Settings</h1>
      </header>
      <Suspense fallback={<Loading label="Loading your settings…" />}>
        <Settings />
      </Suspense>
    </div>
  );
}

async function Settings() {
  const { supabase, user } = await getAccount();
  if (!user) return null; // the layout shows the sign-in prompt

  const { data: profile } = await supabase.from("profiles").select("full_name, notify_emails").eq("id", user.id).maybeSingle();
  const fullName = (profile?.full_name as string | null) ?? (user.user_metadata?.full_name as string | undefined) ?? "";

  return (
    <>
      <SettingsForm fullName={fullName} email={user.email ?? ""} notifyEmails={profile?.notify_emails !== false} />
      <section className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
        <div className="flex flex-col gap-1">
          <span className="text-base">Sign out</span>
          <span className="text-sm text-muted">You can sign back in any time with Google.</span>
        </div>
        <form action="/auth/signout" method="post">
          <button type="submit" className="cursor-pointer rounded-full border border-ink bg-transparent px-6 py-2.5 text-sm text-ink hover:bg-ink hover:text-ivory">Sign out</button>
        </form>
      </section>
    </>
  );
}
