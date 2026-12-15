"use client";

import { createClient } from "@/lib/supabase/client";

// "Continue with Google": sends the visitor to Google, then back to /auth/callback
export default function SignInButton({ next = "/", label = "Sign in with Google", className }: { next?: string; label?: string; className?: string }) {
  async function signIn() {
    const supabase = createClient();
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}` },
    });
  }
  return (
    <button
      type="button"
      onClick={signIn}
      className={className ?? "cursor-pointer rounded-full border border-ink bg-transparent px-[18px] py-[11px] text-sm text-ink hover:bg-ink hover:text-ivory"}
    >
      {label}
    </button>
  );
}
