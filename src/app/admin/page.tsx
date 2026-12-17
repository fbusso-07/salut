import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import VenueHeader, { VenueFooter } from "@/components/VenueHeader";
import { SignInPrompt } from "../account/AccountNav";
import CopyButton from "@/components/CopyButton";
import { getAdmin } from "@/lib/admin";
import { createAdminClient } from "@/lib/supabase/admin";
import { siteUrl } from "@/lib/gifts";
import { approveApplication, declineApplication } from "./actions";
import InviteForm from "./InviteForm";

export const metadata: Metadata = { title: "Salut team", robots: { index: false } };

// Salut team page: the two ways venues join (they apply / we invite them) and what guests ask for.
type App = { id: string; created_at: string; venue_name: string; city: string; kind: string; offer: string; contact_name: string; email: string; phone: string | null; website: string | null; status: string; user_id: string | null };
type Invite = { code: string; created_at: string; venue_name: string; city: string; used_at: string | null; expires_at: string };

const dateFmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });
const isExpired = (iso: string) => new Date(iso).getTime() < Date.now();
const daysAgo = (n: number) => new Date(Date.now() - n * 86400_000).toISOString();
const smallBtn = "inline-flex h-11 cursor-pointer items-center rounded-full px-5 text-[14px] font-medium";

async function Team() {
  const { user, isAdmin } = await getAdmin();
  if (!user) return <SignInPrompt title="Salut team" text="Sign in with the team account." />;
  if (!isAdmin) notFound();

  const db = createAdminClient();
  const since = daysAgo(90);
  const [{ data: apps }, { data: invites }, { data: wishes }] = await Promise.all([
    db.from("venue_applications").select("id, created_at, venue_name, city, kind, offer, contact_name, email, phone, website, status, user_id").order("created_at", { ascending: false }).limit(50),
    db.from("venue_invites").select("code, created_at, venue_name, city, used_at, expires_at").order("created_at", { ascending: false }).limit(30),
    db.from("unmet_wishes").select("wish, country").gte("created_at", since).limit(2000),
  ]);
  const applications = (apps ?? []) as App[];
  const fresh = applications.filter((a) => a.status === "new");
  const reviewed = applications.filter((a) => a.status !== "new");

  // Group similar wishes (same words, any case) per country
  const groups = new Map<string, { wish: string; country: string; n: number }>();
  for (const w of (wishes ?? []) as { wish: string; country: string }[]) {
    const key = `${w.country}|${w.wish.trim().toLowerCase().replace(/\s+/g, " ")}`;
    const g = groups.get(key);
    if (g) g.n++;
    else groups.set(key, { wish: w.wish.trim(), country: w.country, n: 1 });
  }
  const topWishes = [...groups.values()].sort((a, b) => b.n - a.n).slice(0, 15);

  return (
    <div className="flex flex-col gap-14 md:gap-20">
      <header className="flex flex-col gap-4">
        <div className="label-caps text-gold">Salut team</div>
        <h1 className="m-0 font-serif text-[40px] leading-[1.02] font-medium md:text-[60px]">Bring in the venues</h1>
        <p className="m-0 max-w-[620px] text-[16px] leading-relaxed text-muted">Two ways in: venues apply on their own, or you invite the ones you want with a personal link. What guests ask for tells you who to call first.</p>
      </header>

      {/* 1. They come to us */}
      <section aria-labelledby="apps-title" className="flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <span className="label-caps text-gold">They apply</span>
          <h2 id="apps-title" className="m-0 font-serif text-[30px] leading-[1.05] font-medium md:text-[38px]">Applications {fresh.length ? `· ${fresh.length} new` : ""}</h2>
        </div>
        {fresh.length ? (
          <ul className="m-0 flex list-none flex-col gap-4 p-0">
            {fresh.map((a) => (
              <li key={a.id} className="flex flex-col gap-4 border border-line bg-white p-5 md:p-7">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-serif text-[26px] leading-tight">{a.venue_name}</span>
                  <span className="text-[13px] text-muted">{a.city} · {a.kind} · {dateFmt.format(new Date(a.created_at))}</span>
                </div>
                <p className="m-0 text-[15px] leading-relaxed whitespace-pre-line">{a.offer}</p>
                <p className="m-0 text-[14px] text-muted">
                  {a.contact_name} · {a.email}
                  {a.phone ? ` · ${a.phone}` : ""}
                  {a.website ? ` · ${a.website}` : ""}
                  {a.user_id ? " · signed in (panel opens on approval)" : " · not signed in (gets an invite link)"}
                </p>
                <div className="flex flex-wrap gap-3">
                  <form action={approveApplication}>
                    <input type="hidden" name="id" value={a.id} />
                    <button type="submit" className={`${smallBtn} border-0 bg-forest text-ivory hover:bg-ink`}>Approve</button>
                  </form>
                  <form action={declineApplication}>
                    <input type="hidden" name="id" value={a.id} />
                    <button type="submit" className={`${smallBtn} border border-line bg-transparent text-ink hover:border-ink`}>Decline</button>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="m-0 border border-line bg-white px-6 py-8 text-[15px] text-muted">No new applications. Share {siteUrl().replace(/^https?:\/\//, "")}/venues/apply with venues you meet.</p>
        )}
        {reviewed.length > 0 && (
          <details className="text-[14px] text-muted">
            <summary className="cursor-pointer">Reviewed ({reviewed.length})</summary>
            <ul className="mt-3 flex list-none flex-col gap-1 p-0">
              {reviewed.map((a) => (
                <li key={a.id}>{a.venue_name} · {a.city} · {a.status}</li>
              ))}
            </ul>
          </details>
        )}
      </section>

      {/* 2. We go to them */}
      <section aria-labelledby="invite-title" className="flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <span className="label-caps text-gold">You invite them</span>
          <h2 id="invite-title" className="m-0 font-serif text-[30px] leading-[1.05] font-medium md:text-[38px]">Invite a venue</h2>
          <p className="m-0 max-w-[560px] text-[15px] text-muted">Make a personal link, send it on WhatsApp. The owner signs in with Google and their panel is ready. Links last 30 days and work once.</p>
        </div>
        <div className="border border-line bg-white p-5 md:p-7">
          <InviteForm />
        </div>
        {(invites ?? []).length > 0 && (
          <ul className="m-0 flex list-none flex-col divide-y divide-line border border-line bg-white p-0">
            {((invites ?? []) as Invite[]).map((i) => {
              const expired = !i.used_at && isExpired(i.expires_at);
              return (
                <li key={i.code} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                  <span className="flex flex-col">
                    <span className="text-[15px] font-medium">{i.venue_name}</span>
                    <span className="text-[13px] text-muted">{i.city} · sent {dateFmt.format(new Date(i.created_at))}</span>
                  </span>
                  {i.used_at ? (
                    <span className="rounded-full bg-forest px-3 py-1 text-[12px] text-ivory">Joined ✓</span>
                  ) : expired ? (
                    <span className="text-[13px] text-muted">Expired</span>
                  ) : (
                    <CopyButton text={`${siteUrl()}/venues/join/${i.code}`} label="Copy link" />
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* 3. Who to call first */}
      <section aria-labelledby="wish-title" className="flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <span className="label-caps text-gold">Who to call first</span>
          <h2 id="wish-title" className="m-0 font-serif text-[30px] leading-[1.05] font-medium md:text-[38px]">What guests asked for</h2>
          <p className="m-0 max-w-[560px] text-[15px] text-muted">Requests to the concierge that Salut couldn&apos;t match, last 90 days.</p>
        </div>
        {topWishes.length ? (
          <ol className="m-0 flex list-none flex-col divide-y divide-line border border-line bg-white p-0">
            {topWishes.map((w) => (
              <li key={`${w.country}${w.wish}`} className="flex items-center justify-between gap-4 px-5 py-4">
                <span className="text-[15px]">{w.wish}</span>
                <span className="shrink-0 text-[13px] text-muted">{w.country === "AR" ? "Argentina" : "US"} · {w.n}×</span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="m-0 border border-line bg-white px-6 py-8 text-[15px] text-muted">Nothing yet. As people use the concierge, their requests show up here.</p>
        )}
      </section>
    </div>
  );
}

export default function AdminPage() {
  return (
    <div className="flex min-h-screen flex-col bg-ivory text-ink">
      <VenueHeader />
      <main className="section-wrap w-full flex-1 pt-10 pb-24 md:pt-14">
        <Suspense fallback={<div role="status" className="h-[480px] animate-pulse bg-sand" />}>
          <Team />
        </Suspense>
      </main>
      <VenueFooter />
    </div>
  );
}
