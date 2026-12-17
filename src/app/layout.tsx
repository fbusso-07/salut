import type { Metadata, Viewport } from "next";
import { Suspense, ViewTransition } from "react";
import { Cormorant_Garamond, Inter } from "next/font/google";
import TabBar from "@/components/TabBar";
import NavProgress from "@/components/NavProgress";
import Toaster from "@/components/Toaster";
import RevealOnScroll from "@/components/RevealOnScroll";
import { Analytics } from "@vercel/analytics/next";
import { createClient } from "@/lib/supabase/server";
import "./globals.css";

// Fonts: elegant serif for titles, clean sans for text
const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["500", "600"],
  style: ["normal", "italic"],
});
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://salut-beta.vercel.app"),
  title: "Salut — Gifted together",
  description:
    "Not a gift card. A date. Group gifts of accessible-luxury experiences with a real place, a real day and every friend's name on it.",
  openGraph: { siteName: "Salut", type: "website" },
  // Installable app (manifest in src/app/manifest.ts, icons in icon.tsx / apple-icon.tsx)
  applicationName: "Salut",
  appleWebApp: { capable: true, title: "Salut", statusBarStyle: "default" },
  formatDetection: { telephone: false },
};

// viewport-fit=cover lets the phone tab bar sit above the iPhone home indicator (safe-area insets).
// Browser bar matches the ivory header; the installed app's splash/title use the manifest (forest).
export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: "#FAF7F0",
};

// Reads the signed-in person (if any) so the Profile tab can show their avatar
async function TabBarWithUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const avatar = (user?.user_metadata?.avatar_url as string | undefined) ?? null;
  const name = (user?.user_metadata?.full_name as string | undefined) ?? user?.email ?? "";
  const initial = user ? name.trim().charAt(0).toUpperCase() || "S" : null;
  return <TabBar avatar={avatar} initial={initial} />;
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${cormorant.variable} ${inter.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <Suspense fallback={null}>
          <NavProgress />
        </Suspense>
        {/* Quiet crossfade between pages where the browser supports View Transitions */}
        <ViewTransition>{children}</ViewTransition>
        <Suspense fallback={null}>
          <TabBarWithUser />
        </Suspense>
        <Toaster />
        <RevealOnScroll />
        <Analytics />
      </body>
    </html>
  );
}
