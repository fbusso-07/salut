import Link from "next/link";
import { Suspense } from "react";
import Loading from "@/components/Loading";
import { getAccount } from "./data";
import { siteUrl } from "@/lib/gifts";
import { niceName, LEVEL_LABEL, LEVEL_RANK, birthdayLabel, levelFor, nextLevelText, type Level } from "@/lib/social";
import { fundedGiftsOrganized, getOrganizerMoments, getPerks, getWishlist, giftsChippedIn, type Perk } from "@/lib/socialData";
import { Avatar, LevelBadge, MomentsGrid, WishlistRow } from "@/components/social/ui";
import ShareLinks from "@/components/social/ShareLinks";
import ProfileTabs from "@/components/social/ProfileTabs";
import EditProfileForm from "@/components/social/EditProfileForm";
import { removeFromWishlist } from "@/components/social/actions";

// My profile: @handle, member level, stats, edit profile, share my wishlist, Wishlist / Moments tabs and perks.

export const metadata = { title: "My profile — Salut" };

export default function AccountPage() {
  return (
    <Suspense fallback={<Loading label="Loading your profile…" />}>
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

  const [{ data }, { count: active }, funded, chipped, wishlist, moments, perks] = await Promise.all([
    supabase.from("profiles").select("full_name, avatar_url, handle, bio, city, birth_month, birth_day, profile_public").eq("id", user.id).maybeSingle(),
    supabase.from("group_gifts").select("id", { count: "exact", head: true }).eq("organizer_id", user.id).eq("status", "collecting"),
    fundedGiftsOrganized(user.id),
    giftsChippedIn(user.email),
    getWishlist(user.id),
    getOrganizerMoments(user.id, true),
    getPerks(),
  ]);
  const profile = (data as ProfileRow | null) ?? null;
  const name = niceName(profile?.full_name?.trim() || (user.user_metadata?.full_name as string | undefined) || user.email?.split("@")[0] || "You");
  const handle = profile?.handle ?? null;
  const isPublic = profile?.profile_public !== false;
  const level = levelFor(funded);
  const avatar = profile?.avatar_url ?? (user.user_metadata?.avatar_url as string | undefined) ?? null;
  const shareUrl = handle ? `${siteUrl()}/u/${handle}` : null;

  return (
    <div className="flex flex-col gap-10">
      {/* Header */}
      <header className="relative flex flex-col gap-5 border border-line bg-white p-6 md:p-8">
        <Link href="/account/settings" aria-label="Settings" title="Settings" className="absolute top-4 right-4 inline-flex h-10 w-10 items-center justify-center rounded-full text-muted hover:bg-sand hover:text-ink">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
          </svg>
        </Link>

        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <Avatar name={name} url={avatar} size={88} className="border-sand" />
          <div className="flex min-w-0 flex-col gap-1.5 pr-10">
            <h1 className="m-0 font-serif text-[36px] leading-[1.05] font-medium md:text-[44px]">{name}</h1>
            <div className="text-sm text-muted">
              {handle && <span className="text-ink">@{handle}</span>}
              {profile?.city && <> · {profile.city}</>}
              {profile?.birth_month && profile.birth_day && <> · Birthday {birthdayLabel(profile.birth_month, profile.birth_day)}</>}
            </div>
            {profile?.bio && <p className="m-0 max-w-[520px] text-[15px] leading-normal text-muted">{profile.bio}</p>}
          </div>
        </div>

        <LevelProgress level={level} />
      </header>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="GIFTS ORGANIZED" value={funded} text="Fully funded by the group" href="/account/gifts" />
        <StatCard label="COLLECTING NOW" value={active ?? 0} text="Gifts still open" href="/account/gifts" />
        <StatCard label="GIFTS CHIPPED IN" value={chipped} text="Paid with your email" />
      </div>

      {/* Edit + share */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-start gap-3">
          <details className="group w-full [&_summary::-webkit-details-marker]:hidden">
            <summary className="w-fit cursor-pointer list-none rounded-full bg-forest px-6 py-2.5 text-sm text-ivory hover:bg-ink">
              <span className="group-open:hidden">Edit profile</span>
              <span className="hidden group-open:inline">Close</span>
            </summary>
            <div className="mt-4">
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
        </div>

        <section className="flex flex-col gap-3 border border-line bg-white p-6">
          <div className="text-xs font-semibold tracking-[0.2em] text-gold">SHARE MY WISHLIST</div>
          {shareUrl && isPublic ? (
            <>
              <p className="m-0 text-sm text-muted">
                Friends see your birthday and wishlist at <Link href={`/u/${handle}`} className="text-forest">{shareUrl.replace(/^https?:\/\//, "")}</Link>, and can ask for a reminder two weeks before.
              </p>
              <ShareLinks url={shareUrl} text="My Salut wishlist 🥂" />
            </>
          ) : (
            <p className="m-0 text-sm text-muted">Your profile is private, so there&apos;s nothing to share. Turn on &ldquo;Public profile&rdquo; in Edit profile.</p>
          )}
        </section>
      </div>

      {/* Tabs */}
      <ProfileTabs
        tabs={[
          {
            id: "wishlist",
            label: "Wishlist",
            count: wishlist.length,
            panel: wishlist.length ? (
              <div className="flex flex-col gap-4">
                <ul className="m-0 list-none border border-line bg-white px-5 py-1">
                  {wishlist.map((w) => (
                    <WishlistRow
                      key={w.id}
                      item={w.item}
                      action={
                        <form action={removeFromWishlist}>
                          <input type="hidden" name="item_id" value={w.item.id} />
                          <button type="submit" className="cursor-pointer border-0 bg-transparent p-0 text-sm text-muted underline-offset-4 hover:text-ink hover:underline">Remove</button>
                        </form>
                      }
                    />
                  ))}
                </ul>
                <Link href="/gifts" className="w-fit text-sm text-forest underline-offset-4 hover:underline">Add from the catalog →</Link>
              </div>
            ) : (
              <EmptyBox title="Your wishlist is empty" text="Tap ♡ on any experience to save it here. Friends will know exactly what you'd love." href="/gifts" cta="Browse the catalog" />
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

function LevelProgress({ level }: { level: Level }) {
  const pct = Math.round(level.progress * 100);
  return (
    <div className="flex flex-col gap-2 border-t border-line pt-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <LevelBadge level={level} />
        <span className="text-sm text-muted">{nextLevelText(level)}</span>
      </div>
      {level.next && (
        <div className="h-1.5 rounded bg-sand" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={`Progress to ${level.next.label}`}>
          <div className="h-1.5 rounded bg-gold" style={{ width: `${Math.max(4, pct)}%` }} />
        </div>
      )}
      <p className="m-0 text-xs text-muted">Levels grow with each group gift you organize that gets fully funded.</p>
    </div>
  );
}

function Perks({ level, perks }: { level: Level; perks: Perk[] }) {
  if (perks.length === 0) return null;
  const rank = LEVEL_RANK[level.key];
  const sorted = [...perks].sort((a, b) => Number(LEVEL_RANK[b.min_level] <= rank) - Number(LEVEL_RANK[a.min_level] <= rank));
  return (
    <section className="flex flex-col gap-4">
      <div>
        <div className="text-xs font-semibold tracking-[0.24em] text-gold">YOUR PERKS</div>
        <h2 className="m-0 mt-1 font-serif text-[30px] font-medium">Little extras from our venues</h2>
        <p className="m-0 mt-1 text-sm text-muted">Offered by the venues to Salut regulars. Mention your level when you book.</p>
      </div>
      <ul className="m-0 grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-2">
        {sorted.map((p) => {
          const unlocked = LEVEL_RANK[p.min_level] <= rank;
          return (
            <li key={p.id} className={`flex items-start justify-between gap-3 border p-4 ${unlocked ? "border-gold bg-white" : "border-line bg-sand text-muted"}`}>
              <div className="flex flex-col gap-1">
                <span className={unlocked ? "text-ink" : ""}>{p.title}</span>
                {p.venue && <span className="text-xs">{p.venue.name} · {p.venue.city}</span>}
              </div>
              <span className={`shrink-0 text-xs ${unlocked ? "font-semibold tracking-[0.1em] text-gold" : ""}`}>
                {unlocked ? "UNLOCKED" : `Unlocks at ${LEVEL_LABEL[p.min_level]}`}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function StatCard({ label, value, text, href }: { label: string; value: number; text: string; href?: string }) {
  const body = (
    <>
      <div className="text-xs font-semibold tracking-[0.2em] text-gold">{label}</div>
      <div className="font-serif text-[44px] leading-none">{value}</div>
      <div className="text-sm text-muted">{text}</div>
    </>
  );
  const cls = "flex flex-col gap-2 border border-line bg-white p-6 text-ink no-underline";
  return href ? <Link href={href} className={`${cls} hover:border-ink`}>{body}</Link> : <div className={cls}>{body}</div>;
}

function EmptyBox({ title, text, href, cta }: { title: string; text: string; href: string; cta: string }) {
  return (
    <div className="flex flex-col items-start gap-3 border border-dashed border-line bg-white/60 p-8">
      <p className="m-0 font-serif text-[24px] leading-tight">{title}</p>
      <p className="m-0 max-w-[440px] text-sm text-muted">{text}</p>
      <Link href={href} className="text-sm text-forest underline-offset-4 hover:underline">{cta} →</Link>
    </div>
  );
}
