import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import VenueHeader, { VenueFooter } from "@/components/VenueHeader";
import { createClient } from "@/lib/supabase/server";
import ApplyForm from "./ApplyForm";

export const metadata: Metadata = {
  title: "Apply to list your venue — Salut for Venues",
  description: "Restaurants, spas, ateliers and experiences: apply to list on Salut. Free to list, you pay only when a gift is sold.",
};

const next = [
  ["01", "We read it", "Every venue is checked by hand, so the collection stays special."],
  ["02", "We set you up", "Your venue goes live with photos, price and a panel of your own."],
  ["03", "Groups find you", "Friends chip in, the guest books a date, you check the code at the door."],
];

// Prefills name and email when the applicant is already signed in with Google
async function FormWithUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const name = (user?.user_metadata?.full_name as string | undefined) ?? "";
  return <ApplyForm defaultName={name} defaultEmail={user?.email ?? ""} />;
}

export default function ApplyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-ivory text-ink">
      <VenueHeader />
      <main className="section-wrap grid flex-1 grid-cols-1 gap-12 py-12 md:py-20 lg:grid-cols-[1fr_1.25fr] lg:gap-20">
        <div className="flex flex-col gap-6">
          <Link href="/venues" className="inline-flex min-h-[44px] w-fit items-center gap-1.5 text-[14px] text-muted no-underline hover:text-ink">
            <span aria-hidden="true">←</span> Salut for Venues
          </Link>
          <div className="label-caps text-gold">Apply to list</div>
          <h1 className="m-0 font-serif text-[42px] leading-[1.03] font-medium md:text-[60px]">Become the gift everyone chips in for.</h1>
          <p className="m-0 max-w-[460px] text-[17px] leading-relaxed text-muted">Two minutes. No fees to list: you pay a commission only when a gift is sold, and every booking arrives already paid.</p>
          <ol className="m-0 mt-2 flex list-none flex-col gap-5 p-0">
            {next.map(([n, title, text]) => (
              <li key={n} className="flex gap-4">
                <span className="font-serif text-[22px] leading-none text-gold">{n}</span>
                <span className="flex flex-col gap-1">
                  <span className="text-[15px] font-medium">{title}</span>
                  <span className="text-[14px] leading-relaxed text-muted">{text}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
        <div className="relative self-start rounded-[24px] border border-line bg-white p-6 md:p-10">
          <Suspense fallback={<div className="h-[520px] animate-pulse rounded bg-sand" />}>
            <FormWithUser />
          </Suspense>
        </div>
      </main>
      <VenueFooter />
    </div>
  );
}
