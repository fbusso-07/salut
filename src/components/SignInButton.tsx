"use client";


// "Continue with Google": sends the visitor to Google, then back to /auth/callback
export default function SignInButton({ next = "/", label = "Sign in with Google", className }: { next?: string; label?: string; className?: string }) {
  async function signIn() {
    // Loaded on tap: keeps the Supabase library (≈250 KB) out of every page's first load
    const { createClient } = await import("@/lib/supabase/client");
    await createClient().auth.signInWithOAuth({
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
