import { Suspense } from "react";
import { getAccount } from "../data";
import SettingsForm from "./SettingsForm";

export const metadata = { title: "Settings — Salut" };

export default function SettingsPage() {
  return (
    <div className="flex max-w-[720px] flex-col gap-10 md:gap-12">
      <header className="flex flex-col gap-4">
        <div className="label-caps text-gold">My account</div>
        <h1 className="m-0 font-serif text-[40px] leading-[1.02] font-medium md:text-[60px]">Settings</h1>
        <p className="m-0 max-w-[480px] text-[16px] leading-relaxed text-muted">Your name, how you sign in and the emails we send you.</p>
      </header>
      <Suspense fallback={<SettingsSkeleton />}>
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
    <div className="flex flex-col gap-12">
      <SettingsForm fullName={fullName} email={user.email ?? ""} notifyEmails={profile?.notify_emails !== false} />
      <section aria-labelledby="session-title" className="flex flex-col gap-3">
        <h2 id="session-title" className="m-0 mb-3 label-caps text-gold">Session</h2>
        <div className="flex flex-wrap items-center justify-between gap-4 border border-line bg-white p-5 md:p-6">
          <div className="flex flex-col gap-1">
            <span className="text-[15px] font-medium">Sign out</span>
            <span className="text-[13px] text-muted">You can sign back in any time with Google.</span>
          </div>
          <form action="/auth/signout" method="post">
            <button
              type="submit"
              className="inline-flex h-11 cursor-pointer items-center rounded-full border border-ink bg-transparent px-6 text-[14px] text-ink transition-colors hover:bg-ink hover:text-ivory focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
            >
              Sign out
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}

function SettingsSkeleton() {
  return (
    <div role="status" className="flex flex-col gap-10">
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex flex-col gap-3">
          <div className="h-3 w-24 animate-pulse rounded bg-sand" />
          <div className="h-[104px] animate-pulse border border-line bg-white" />
        </div>
      ))}
      <span className="sr-only">Loading your settings…</span>
    </div>
  );
}
