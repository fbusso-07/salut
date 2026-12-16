import { Suspense } from "react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { stopReminder } from "./actions";

export const metadata = { title: "Stop birthday reminders — Salut", robots: { index: false } };

// Unsubscribe page for "Remind me before their birthday" emails. A button (not the link itself) stops it,
// so email scanners that open links can't unsubscribe people by accident.
export default function StopReminderPage({ searchParams }: PageProps<"/reminders/stop">) {
  return (
    <div className="min-h-screen bg-ivory text-ink">
      <SiteHeader />
      <main className="mx-auto flex max-w-[560px] flex-col gap-5 px-5 py-20 text-center">
        <Suspense fallback={null}>
          <Body searchParams={searchParams} />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}

async function Body({ searchParams }: { searchParams: PageProps<"/reminders/stop">["searchParams"] }) {
  const sp = await searchParams;
  if (sp.done) {
    return (
      <>
        <h1 className="m-0 font-serif text-[40px] font-medium leading-tight">Done</h1>
        <p className="m-0 text-muted">You won&apos;t get that birthday reminder again.</p>
      </>
    );
  }
  const id = typeof sp.id === "string" ? sp.id : "";
  return (
    <>
      <h1 className="m-0 font-serif text-[40px] font-medium leading-tight">Stop this birthday reminder?</h1>
      <p className="m-0 text-muted">We only send it once a year, two weeks before the birthday.</p>
      <form action={stopReminder} className="mt-2">
        <input type="hidden" name="id" value={id} />
        <button type="submit" className="cursor-pointer rounded-full border-0 bg-forest px-7 py-4 text-[15px] text-ivory hover:bg-ink">
          Stop the reminder
        </button>
      </form>
    </>
  );
}
