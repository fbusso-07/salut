import { Suspense } from "react";
import Loading from "@/components/Loading";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { NavLinks, SignInPrompt, type NavItem } from "./AccountNav";
import { getAccount } from "./data";

// My account: shared frame for My profile, Wishlist, My gifts and Settings.
// Phones and tablets get one compact row of pills (the bottom tab bar covers the rest);
// desktop gets a quiet left navigation.
export default function AccountLayout(props: LayoutProps<"/account">) {
  return (
    <div className="min-h-screen bg-ivory text-ink">
      <SiteHeader />
      <main className="section-wrap pt-6 pb-28 md:pt-10 lg:pt-14 lg:pb-28">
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
      <div className="py-6 md:py-10">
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
    <div className="flex flex-col gap-8 md:gap-10 lg:flex-row lg:gap-16">
      <aside className="lg:sticky lg:top-28 lg:w-[220px] lg:shrink-0 lg:self-start">
        <div className="mb-5 hidden pl-5 label-caps text-gold lg:block">My account</div>
        <NavLinks items={items} root="/account" />
      </aside>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
