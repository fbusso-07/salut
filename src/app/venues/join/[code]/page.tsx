import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import VenueHeader, { VenueFooter } from "@/components/VenueHeader";
import SignInButton from "@/components/SignInButton";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { claimInvite } from "./actions";

export const metadata: Metadata = { title: "You're invited — Salut for Venues", robots: { index: false } };

// Invites last 30 days
const isExpired = (iso: string) => new Date(iso).getTime() < Date.now();

const card = "mx-auto flex w-full max-w-[600px] flex-col items-center gap-5 rounded-[24px] border border-line bg-white px-6 py-12 text-center md:px-14 md:py-16";

async function Invite({ params }: { params: PageProps<"/venues/join/[code]">["params"] }) {
  const { code } = await params;
  const valid = /^[a-z0-9]{10,32}$/.test(code);
  const { data: invite } = valid
    ? await createAdminClient().from("venue_invites").select("venue_name, city, used_at, used_by, expires_at").eq("code", code).maybeSingle()
    : { data: null };
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!invite || isExpired(invite.expires_at)) {
    return (
      <div className={card}>
        <div className="label-caps text-gold">Invite</div>
        <p className="m-0 font-serif text-[32px] leading-[1.1]">This link isn&apos;t valid anymore.</p>
        <p className="m-0 max-w-[400px] text-[15px] leading-relaxed text-muted">Invites last 30 days. Ask us for a new one, or apply in two minutes.</p>
        <Link href="/venues/apply" className="btn-primary mt-2">Apply to list your venue</Link>
      </div>
    );
  }
  if (invite.used_at) {
    const mine = user && invite.used_by === user.id;
    return (
      <div className={card}>
        <div className="label-caps text-gold">{invite.venue_name}</div>
        <p className="m-0 font-serif text-[32px] leading-[1.1]">{mine ? "Your panel is ready." : "This invite was already used."}</p>
        <Link href="/venue" className="btn-primary mt-2">Open the venue panel</Link>
      </div>
    );
  }
  return (
    <div className={card}>
      <div className="label-caps text-gold">Salut for Venues · personal invite</div>
      <h1 className="m-0 font-serif text-[40px] leading-[1.03] font-medium md:text-[54px]">{invite.venue_name}, you&apos;re invited.</h1>
      <p className="m-0 max-w-[440px] text-[16px] leading-relaxed text-muted">
        Groups of friends in {invite.city} chip in to gift experiences like yours. Join Salut free: you pay a commission only when a gift is sold, and every booking arrives already paid.
      </p>
      {user ? (
        <form action={claimInvite} className="mt-2 flex flex-col items-center gap-3">
          <input type="hidden" name="code" value={code} />
          <button type="submit" className="btn-primary cursor-pointer border-0">Set up my venue panel</button>
          <p className="m-0 text-[13px] text-muted">Signed in as {user.email}</p>
        </form>
      ) : (
        <div className="mt-2 flex flex-col items-center gap-3">
          <SignInButton next={`/venues/join/${code}`} label="Continue with Google" className="btn-primary cursor-pointer border-0" />
          <p className="m-0 text-[13px] text-muted">One tap, no new password. Then your panel is ready.</p>
        </div>
      )}
      <Link href="/venues" className="text-[14px] text-forest underline decoration-line underline-offset-4">How Salut works for venues</Link>
    </div>
  );
}

export default function JoinPage(props: PageProps<"/venues/join/[code]">) {
  return (
    <div className="flex min-h-screen flex-col bg-ivory text-ink">
      <VenueHeader />
      <main className="section-wrap flex w-full flex-1 items-start py-12 md:py-20">
        <Suspense fallback={<div className={`${card} h-[420px] animate-pulse`} />}>
          <Invite params={props.params} />
        </Suspense>
      </main>
      <VenueFooter />
    </div>
  );
}
