/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { io } from "next/cache";
import Loading from "@/components/Loading";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { birthdayLabel, daysUntilBirthday, inDaysText, levelFor } from "@/lib/social";
import { displayName, firstName, getProfileStats, getOrganizerMoments, getPublicProfile, getWishlist } from "@/lib/socialData";
import { Avatar, LevelBadge, MomentsGrid, WishlistRow } from "@/components/social/ui";
import RemindForm from "@/components/social/RemindForm";

// Public profile: /u/<handle>. Birthday (no year), "Remind me", wishlist and public Moments.

export async function generateMetadata(props: PageProps<"/u/[handle]">) {
  const p = await getPublicProfile((await props.params).handle);
  if (!p) return { title: "Salut" };
  const name = displayName(p);
  return { title: `${name} (@${p.handle}) — Salut`, description: `${firstName(p)}'s wishlist on Salut. Gifted together.` };
}

export default function PublicProfilePage(props: PageProps<"/u/[handle]">) {
  return (
    <div className="min-h-screen bg-ivory text-ink">
      <SiteHeader />
      <main className="mx-auto w-full max-w-[960px] px-6 pt-4 pb-20 md:px-8">
        <Suspense fallback={<Loading label="Loading profile…" />}>
          <Profile params={props.params} />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}

async function Profile({ params }: { params: PageProps<"/u/[handle]">["params"] }) {
  const { handle } = await params;
  const p = await getPublicProfile(handle);
  if (!p) notFound();

  const [wishlist, stats, moments] = await Promise.all([getWishlist(p.id), getProfileStats(p.id), getOrganizerMoments(p.id, false, 12)]);
  const name = displayName(p);
  const first = firstName(p);
  const funded = stats.organized;
  const level = levelFor(funded);
  const cover = wishlist.find((w) => w.item.photo_url)?.item.photo_url ?? null;

  await io(); // "in N days" is computed per request
  const today = new Date().toISOString().slice(0, 10);
  const days = p.birth_month && p.birth_day ? daysUntilBirthday(p.birth_month, p.birth_day, today) : null;

  return (
    <div className="flex flex-col gap-10">
      {/* Cover + avatar */}
      <section className="flex flex-col">
        <div className="relative h-[180px] overflow-hidden bg-forest md:h-[260px]">
          {cover && <img src={cover} alt="" className="h-full w-full object-cover opacity-90" />}
          <div className="absolute inset-0 bg-gradient-to-t from-[color-mix(in_srgb,var(--color-ink)_45%,transparent)] to-transparent" />
        </div>
        <div className="relative z-10 -mt-12 flex flex-col gap-3 px-2 md:-mt-14 md:px-6">
          <Avatar name={name} url={p.avatar_url} size={104} />
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="m-0 font-serif text-[40px] leading-[1.05] font-medium md:text-[52px]">{name}</h1>
            <LevelBadge level={level} />
          </div>
          <div className="text-sm text-muted">
            @{p.handle}
            {p.city && <> · {p.city}</>}
          </div>
          {p.bio && <p className="m-0 max-w-[560px] text-[16px] leading-normal text-muted">{p.bio}</p>}
          {/* Public numbers: never amounts */}
          {stats.organized > 0 && (
            <dl className="m-0 mt-2 flex flex-wrap gap-x-8 gap-y-3">
              {[
                [stats.organized, stats.organized === 1 ? "gift organized" : "gifts organized"],
                [stats.friends, stats.friends === 1 ? "friend brought together" : "friends brought together"],
                [stats.cities.length, stats.cities.length === 1 ? "city" : "cities"],
              ].map(([n, label]) => (
                <div key={String(label)} className="flex items-baseline gap-2">
                  <dt className="sr-only">{label}</dt>
                  <dd className="m-0 font-serif text-[28px] leading-none">{n}</dd>
                  <span aria-hidden="true" className="text-[13px] text-muted">{label}</span>
                </div>
              ))}
            </dl>
          )}
        </div>
      </section>

      {/* Birthday + reminder */}
      {p.birth_month && p.birth_day && days !== null && (
        <section className="flex flex-col gap-4 border border-line bg-white p-6 md:p-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <div className="text-xs font-semibold tracking-[0.24em] text-gold">BIRTHDAY</div>
              <div className="mt-1 font-serif text-[30px] leading-tight">{birthdayLabel(p.birth_month, p.birth_day)}</div>
            </div>
            <div className={`text-lg ${days <= 30 ? "font-semibold text-forest" : "text-muted"}`}>{days === 0 ? "Today! 🥂" : inDaysText(days)}</div>
          </div>
          <RemindForm handle={p.handle} name={first} />
        </section>
      )}

      {/* Wishlist */}
      <section className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="text-xs font-semibold tracking-[0.24em] text-gold">WISHLIST</div>
            <h2 className="m-0 mt-1 font-serif text-[32px] font-medium">What {first} would love</h2>
          </div>
          {wishlist[0] && (
            <Link href={`/start?item=${wishlist[0].item.slug}`} className="rounded-full bg-forest px-6 py-3 text-sm text-ivory no-underline hover:bg-ink">
              Start a group gift from {first}&apos;s list
            </Link>
          )}
        </div>
        {wishlist.length ? (
          <ul className="m-0 list-none border border-line bg-white px-5 py-1">
            {wishlist.map((w) => (
              <WishlistRow
                key={w.id}
                item={w.item}
                action={
                  <Link href={`/start?item=${w.item.slug}`} className="text-sm text-forest underline-offset-4 hover:underline">
                    Start a group gift →
                  </Link>
                }
              />
            ))}
          </ul>
        ) : (
          <p className="m-0 border border-dashed border-line bg-white/60 p-6 text-sm text-muted">
            {first} hasn&apos;t saved anything yet. <Link href="/gifts" className="text-forest">Browse the catalog</Link> or <Link href="/quiz" className="text-forest">ask the Concierge</Link>.
          </p>
        )}
      </section>

      {/* Public Moments */}
      {moments.length > 0 && (
        <section className="flex flex-col gap-4">
          <div>
            <div className="text-xs font-semibold tracking-[0.24em] text-gold">MOMENTS</div>
            <h2 className="m-0 mt-1 font-serif text-[32px] font-medium">Gifts {first} organized</h2>
          </div>
          <MomentsGrid moments={moments} cols={3} />
        </section>
      )}
    </div>
  );
}
