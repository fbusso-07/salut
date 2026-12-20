import Link from "next/link";
import { Suspense } from "react";
import { getAccount } from "./data";
import { siteUrl } from "@/lib/gifts";
import { niceName, LEVEL_LABEL, LEVEL_RANK, birthdayLabel, levelFor, nextLevelText, type Level } from "@/lib/social";
import { getProfileStats, type ProfileStats, getOrganizerMoments, getPerks, getWishlist, giftsChippedIn, type Perk } from "@/lib/socialData";
import MemberCard from "@/components/social/MemberCard";
import { formatUSD } from "@/lib/catalog";
import { Avatar, LevelBadge, MomentsGrid, WishlistCard } from "@/components/social/ui";
import ShareLinks from "@/components/social/ShareLinks";
import ProfileTabs from "@/components/social/ProfileTabs";
import EditProfileForm from "@/components/social/EditProfileForm";
import { removeFromWishlist } from "@/components/social/actions";

// My profile: @handle, member level, stats, edit profile, share my wishlist, Wishlist / Moments tabs and perks.

export const metadata = { title: "My profile — Salut" };

export default function AccountPage() {
  return (
    <Suspense fallback={<ProfileSkeleton />}>
      <MyProfile />
    </Suspense>
  );
}

type ProfileRow = {
  full_name: string | null;
  avatar_url: string | null;
  handle: string | null;
  bio: string | null;
  city: string | null;
  birth_month: number | null;
  birth_day: number | null;
  profile_public: boolean | null;
};

async function MyProfile() {
  const { supabase, user } = await getAccount();
  if (!user) return null; // the layout shows the sign-in prompt

  const [{ data }, { count: active }, stats, chipped, wishlist, moments, perks] = await Promise.all([
    supabase.from("profiles").select("full_name, avatar_url, handle, bio, city, birth_month, birth_day, profile_public").eq("id", user.id).maybeSingle(),
    supabase.from("group_gifts").select("id", { count: "exact", head: true }).eq("organizer_id", user.id).eq("status", "collecting").neq("slug", "robot-test"),
    getProfileStats(user.id),
    giftsChippedIn(user.email),
    getWishlist(user.id),
    getOrganizerMoments(user.id, true),
    getPerks(),
  ]);
  const profile = (data as ProfileRow | null) ?? null;
  const name = niceName(profile?.full_name?.trim() || (user.user_metadata?.full_name as string | undefined) || user.email?.split("@")[0] || "You");
  const handle = profile?.handle ?? null;
  const isPublic = profile?.profile_public !== false;
  const funded = stats.organized;
  const level = levelFor(funded);
  const avatar = profile?.avatar_url ?? (user.user_metadata?.avatar_url as string | undefined) ?? null;
  const shareUrl = handle ? `${siteUrl()}/u/${handle}` : null;

  return (
    <div className="flex flex-col gap-12 md:gap-16">
      {/* Header: who I am, my level, a way to settings */}
      <header className="relative flex flex-col gap-7 border border-line bg-white p-6 md:p-10">
        <Link
          href="/account/settings"
          aria-label="Settings"
          title="Settings"
          className="absolute top-3 right-3 inline-flex h-11 w-11 items-center justify-center rounded-full text-muted transition-colors hover:bg-sand hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest md:top-5 md:right-5"
        >
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
          </svg>
        </Link>

        <div className="grid grid-cols-1 items-center gap-7 lg:grid-cols-[1fr_auto]">
        <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:gap-7">
          <Avatar name={name} url={avatar} size={96} className="border-sand shadow-[0_0_0_1px_var(--color-line)]" />
          <div className="flex min-w-0 flex-col gap-2 pr-10">
            <div className="label-caps text-gold">My profile</div>
            <h1 className="m-0 font-serif text-[38px] leading-[1.02] font-medium break-words md:text-[52px]">{name}</h1>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[14px] text-muted">
              {handle && <span className="font-medium text-ink">@{handle}</span>}
              {profile?.city && (
                <>
                  {handle && <span aria-hidden="true" className="text-gold">·</span>}
                  <span>{profile.city}</span>
                </>
              )}
              {profile?.birth_month && profile.birth_day && (
                <>
                  {(handle || profile?.city) && <span aria-hidden="true" className="text-gold">·</span>}
                  <span>Birthday {birthdayLabel(profile.birth_month, profile.birth_day)}</span>
                </>
              )}
            </div>
            {profile?.bio && <p className="m-0 max-w-[520px] text-[15px] leading-relaxed text-muted">{profile.bio}</p>}
          </div>
        </div>
        <MemberCard name={name} level={level} memberNo={stats.memberNo} since={stats.memberSince} />
        </div>

        <LevelProgress level={level} />
      </header>

      {/* My Salut in numbers (real data only) */}
      <section aria-labelledby="numbers-title" className="flex flex-col gap-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="numbers-title" className="m-0 font-serif text-[30px] leading-[1.05] font-medium md:text-[38px]">My Salut in numbers</h2>
          <span className="text-[13px] text-muted">Amounts are only visible to you</span>
        </div>
        <div className="grid grid-cols-2 border border-line bg-white md:grid-cols-3">
          <StatCard label="Gifts organized" value={stats.organized} text="Fully funded by the group" href="/account/gifts" />
          <StatCard label="Friends brought together" value={stats.friends} text="Everyone who chipped in" />
          <StatCard label="Given together" value={formatUSD(stats.givenCents)} text="By your groups, all gifts" />
          <StatCard label="Collecting now" value={active ?? 0} text="Gifts still open" href="/account/gifts" />
          <StatCard label="Chipped in" value={chipped} text="Gifts you paid into" />
          <StatCard label={stats.cities.length === 1 ? "City" : "Cities"} value={stats.cities.length} text={stats.cities.join(" · ") || "Where your gifts happen"} />
        </div>
        <YearStrip stats={stats} />
      </section>

      {/* Share + edit */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-[1.4fr_1fr]">
        <div className="flex flex-col gap-4 bg-sand p-6 md:p-8">
          <div className="label-caps text-gold">Share my wishlist</div>
          {shareUrl && isPublic ? (
            <>
              <p className="m-0 font-serif text-[24px] leading-[1.15] md:text-[28px]">One link, and friends know exactly what to give.</p>
              <p className="m-0 text-[14px] leading-relaxed text-muted">
                They see your birthday and wishlist at{" "}
                <Link href={`/u/${handle}`} className="break-all text-forest underline decoration-line underline-offset-4 hover:decoration-forest">
                  {shareUrl.replace(/^https?:\/\//, "")}
                </Link>
                , and can ask for a reminder two weeks before.
              </p>
              <div className="pt-1">
                <ShareLinks url={shareUrl} text="My Salut wishlist 🥂" />
              </div>
            </>
          ) : (
            <>
              <p className="m-0 font-serif text-[24px] leading-[1.15] md:text-[28px]">Your profile is private.</p>
              <p className="m-0 text-[14px] leading-relaxed text-muted">There&apos;s nothing to share yet. Turn on &ldquo;Public profile&rdquo; in Edit profile.</p>
            </>
          )}
        </div>

        <details className="group self-start border border-line bg-white [&_summary::-webkit-details-marker]:hidden lg:col-span-2 lg:row-start-2">
          <summary className="flex min-h-[64px] cursor-pointer list-none items-center justify-between gap-4 px-6 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-forest md:px-8">
            <span className="flex flex-col">
              <span className="font-serif text-[22px] leading-tight">Edit profile</span>
              <span className="text-[13px] text-muted">Handle, bio, city, birthday and privacy</span>
            </span>
            <span aria-hidden="true" className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line text-[18px] leading-none transition-transform group-open:rotate-45">+</span>
          </summary>
          <div className="border-t border-line [&>form]:border-0">
            <EditProfileForm
              handle={handle ?? ""}
              bio={profile?.bio ?? ""}
              city={profile?.city ?? ""}
              birthMonth={profile?.birth_month ?? null}
              birthDay={profile?.birth_day ?? null}
              profilePublic={isPublic}
            />
          </div>
        </details>

        <Link
          href="/account/gifts"
          className="group hidden flex-col justify-between gap-6 border border-line bg-white p-8 text-ink no-underline transition-colors hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest lg:flex lg:col-start-2 lg:row-start-1"
        >
          <span className="label-caps text-gold">My gifts</span>
          <span className="font-serif text-[28px] leading-[1.1]">Follow every group gift you organize.</span>
          <span className="text-[14px] text-forest">Open My gifts <span aria-hidden="true" className="inline-block transition-transform group-hover:translate-x-1">→</span></span>
        </Link>
      </section>

      {/* Wishlist / Moments */}
      <ProfileTabs
        tabs={[
          {
            id: "wishlist",
            label: "Wishlist",
            count: wishlist.length,
            panel: wishlist.length ? (
              <div className="flex flex-col gap-8">
                <ul className="m-0 grid list-none grid-cols-2 gap-x-3 gap-y-8 p-0 md:gap-x-5 xl:grid-cols-3">
                  {wishlist.map((w) => (
                    <WishlistCard key={w.id} item={w.item} overlay={<RemoveHeart itemId={w.item.id} title={w.item.title} />} />
                  ))}
                </ul>
                <Link href="/gifts" className="btn-outline w-fit">Add from the catalog</Link>
              </div>
            ) : (
              <EmptyBox title="Your wishlist is empty" text="Tap the heart on any experience to save it here. Friends will know exactly what you'd love." href="/gifts" cta="Browse the catalog" />
            ),
          },
          {
            id: "moments",
            label: "Moments",
            count: moments.length,
            panel: moments.length ? (
              <MomentsGrid moments={moments} cols={2} showVisibility />
            ) : (
              <EmptyBox title="No Moments yet" text="When someone you gifted shares a photo of their experience, it appears here." href="/moments" cta="See all Moments" />
            ),
          },
        ]}
      />

      <Perks level={level} perks={perks} />
    </div>
  );
}

// Filled heart on a wishlist photo: tap to remove (same form and action as before)
function RemoveHeart({ itemId, title }: { itemId: string; title: string }) {
  return (
    <form action={removeFromWishlist}>
      <input type="hidden" name="item_id" value={itemId} />
      <button
        type="submit"
        aria-label={`Remove ${title} from my wishlist`}
        title="Remove from my wishlist"
        className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border-0 bg-ivory/95 text-forest shadow-[0_1px_8px_rgba(20,20,20,0.12)] transition-colors hover:bg-white hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
      >
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <path
            d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 8 3.4 4.5 6.9 4.5c2.1 0 3.6 1.2 5.1 3 1.5-1.8 3-3 5.1-3 3.5 0 5.5 3.5 4.2 6.8-1.8 4.6-9.3 9.2-9.3 9.2z"
            fill="currentColor"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    </form>
  );
}

function LevelProgress({ level }: { level: Level }) {
  const pct = Math.round(level.progress * 100);
  return (
    <div className="flex flex-col gap-3 border-t border-line pt-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <LevelBadge level={level} />
        <span className="text-[14px] text-muted">{nextLevelText(level)}</span>
      </div>
      {level.next && (
        <div className="h-1 overflow-hidden rounded-full bg-sand" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={`Progress to ${level.next.label}`}>
          <div className="h-1 rounded-full bg-linear-to-r from-gold-light to-gold" style={{ width: `${Math.max(4, pct)}%` }} />
        </div>
      )}
      <p className="m-0 text-[13px] text-muted">Levels grow with each group gift you organize that gets fully funded.</p>
    </div>
  );
}

function Perks({ level, perks }: { level: Level; perks: Perk[] }) {
  if (perks.length === 0) return null;
  const rank = LEVEL_RANK[level.key];
  const sorted = [...perks].sort((a, b) => Number(LEVEL_RANK[b.min_level] <= rank) - Number(LEVEL_RANK[a.min_level] <= rank));
  return (
    <section className="flex flex-col gap-6 border-t border-line pt-12 md:pt-16">
      <div className="flex flex-col gap-3">
        <div className="label-caps text-gold">Your perks</div>
        <h2 className="m-0 font-serif text-[32px] leading-[1.05] font-medium md:text-[40px]">Little extras from our venues</h2>
        <p className="m-0 max-w-[520px] text-[15px] leading-relaxed text-muted">Offered by the venues to Salut regulars. Mention your level when you book.</p>
      </div>
      <ul className="m-0 grid list-none grid-cols-1 gap-3 p-0 md:grid-cols-2">
        {sorted.map((p) => {
          const unlocked = LEVEL_RANK[p.min_level] <= rank;
          return (
            <li
              key={p.id}
              className={`flex items-start gap-4 border p-5 ${unlocked ? "border-gold-light bg-white" : "border-line bg-transparent"}`}
            >
              <span
                aria-hidden="true"
                className={`mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${unlocked ? "bg-forest text-gold-light" : "border border-line text-muted"}`}
              >
                {unlocked ? (
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
                ) : (
                  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><rect x="5" y="11" width="14" height="9" rx="1.5" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
                )}
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <span className={`text-[15px] leading-snug ${unlocked ? "text-ink" : "text-muted"}`}>{p.title}</span>
                {p.venue && <span className="text-[13px] text-muted">{p.venue.name} · {p.venue.city}</span>}
                <span className={`mt-1 text-[11px] font-semibold tracking-[0.16em] uppercase ${unlocked ? "text-gold" : "text-muted"}`}>
                  {unlocked ? "Unlocked" : `Unlocks at ${LEVEL_LABEL[p.min_level]}`}
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function StatCard({ label, value, text, href }: { label: string; value: number | string; text: string; href?: string }) {
  const body = (
    <>
      <span className="truncate font-serif text-[34px] leading-none tabular-nums md:text-[48px]">{value}</span>
      <span className="text-[11px] font-semibold tracking-[0.14em] text-gold uppercase md:text-[12px]">{label}</span>
      <span className="hidden text-[13px] text-muted sm:block">{text}</span>
    </>
  );
  const cls = "flex min-w-0 flex-col gap-2 border-b border-l border-line p-4 text-ink no-underline -ml-px -mb-px sm:p-6 md:p-8";
  return href ? (
    <Link href={href} className={`${cls} transition-colors hover:bg-ivory focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-forest`}>{body}</Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}

function EmptyBox({ title, text, href, cta }: { title: string; text: string; href: string; cta: string }) {
  return (
    <div className="flex flex-col items-center gap-4 border border-line bg-white px-6 py-14 text-center">
      <p className="m-0 font-serif text-[28px] leading-tight">{title}</p>
      <p className="m-0 max-w-[420px] text-[15px] leading-relaxed text-muted">{text}</p>
      <Link href={href} className="btn-outline mt-2">{cta}</Link>
    </div>
  );
}

// Matches the header + stats layout while the profile loads
function ProfileSkeleton() {
  return (
    <div className="flex flex-col gap-12 md:gap-16" role="status">
      <div className="flex flex-col gap-7 border border-line bg-white p-6 md:p-10">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-7">
          <div className="h-24 w-24 animate-pulse rounded-full bg-sand" />
          <div className="flex flex-1 flex-col gap-3">
            <div className="h-3 w-24 animate-pulse rounded bg-sand" />
            <div className="h-10 w-2/3 max-w-[360px] animate-pulse rounded bg-sand" />
            <div className="h-4 w-1/2 max-w-[260px] animate-pulse rounded bg-sand" />
          </div>
        </div>
        <div className="h-1 w-full animate-pulse rounded-full bg-sand" />
      </div>
      <div className="grid grid-cols-3 border border-line bg-white">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex flex-col gap-3 border-l border-line p-4 first:border-l-0 sm:p-6 md:p-8">
            <div className="h-10 w-12 animate-pulse rounded bg-sand" />
            <div className="h-3 w-20 animate-pulse rounded bg-sand" />
          </div>
        ))}
      </div>
      <span className="sr-only">Loading your profile…</span>
    </div>
  );
}

// "Your year with Salut": one sentence from real numbers, like a yearly recap
function YearStrip({ stats }: { stats: ProfileStats }) {
  const year = new Date().getUTCFullYear();
  const { organized, friends } = stats.thisYear;
  return (
    <div className="relative overflow-hidden bg-forest px-6 py-7 text-ivory md:px-10 md:py-9">
      <span aria-hidden="true" className="pointer-events-none absolute -right-10 -bottom-16 font-serif text-[160px] leading-none text-ivory/[0.06] md:text-[220px]">{year}</span>
      <div className="relative flex flex-col gap-3 md:flex-row md:items-center md:justify-between md:gap-8">
        <div className="flex flex-col gap-2">
          <span className="label-caps text-gold-light">Your {year} with Salut</span>
          <p className="m-0 max-w-[620px] font-serif text-[24px] leading-[1.2] md:text-[30px]">
            {organized
              ? `You brought ${friends} ${friends === 1 ? "friend" : "friends"} together for ${organized} ${organized === 1 ? "gift" : "gifts"}${stats.cities.length ? ` in ${stats.cities.length === 1 ? stats.cities[0] : `${stats.cities.length} cities`}` : ""}.`
              : "Your year starts with your first group gift."}
          </p>
        </div>
        <Link href="/gifts" className="inline-flex h-12 shrink-0 items-center justify-center self-start rounded-full bg-ivory px-6 text-[14px] font-medium text-forest no-underline hover:bg-white md:self-auto">
          {organized ? "Plan the next one" : "Start a group gift"}
        </Link>
      </div>
    </div>
  );
}
