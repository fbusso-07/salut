import { Suspense } from "react";
import Loading from "@/components/Loading";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { NavLinks, SignInPrompt, type NavItem } from "./AccountNav";
import { getAccount } from "./data";

// My account: shared frame (sidebar on desktop, tabs on phones) for Overview, My gifts and Settings.
export default function AccountLayout(props: LayoutProps<"/account">) {
  return (
    <div className="min-h-screen bg-ivory text-ink">
      <SiteHeader />
      <main className="mx-auto w-full max-w-[1240px] px-6 pt-6 pb-20 md:px-8">
        <Suspense fallback={<Loading label="Loading your account…" />}>
          <AccountShell>{props.children}</AccountShell>
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}

async function AccountShell({ children }: { children: React.ReactNode }) {
  const { user, ownsVenue } = await getAccount();
  if (!user) {
    return (
      <div className="pt-8">
        <SignInPrompt title="Your Salut account" text="Sign in to follow your group gifts, send the surprise and manage your settings." />
      </div>
    );
  }

  const items: NavItem[] = [
    { href: "/account", label: "My profile" },
    { href: "/account/wishlist", label: "Wishlist" },
    { href: "/account/gifts", label: "My gifts" },
    { href: "/account/settings", label: "Settings" },
    ...(ownsVenue ? [{ href: "/venue", label: "Venue panel" }] : []),
  ];

  return (
    <div className="flex flex-col gap-8 md:flex-row md:gap-14">
      <aside className="md:w-[200px] md:shrink-0 md:pt-3">
        <div className="mb-4 hidden text-xs font-semibold tracking-[0.24em] text-gold md:block">MY ACCOUNT</div>
        <NavLinks items={items} root="/account" />
      </aside>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
