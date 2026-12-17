import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import ContactForm from "./ContactForm";

export const metadata: Metadata = {
  title: "Contact — Salut",
  description: "Questions about a gift, team invoices or listing your venue: write to the Salut team.",
};

async function Form({ searchParams }: { searchParams: PageProps<"/contact">["searchParams"] }) {
  const sp = await searchParams;
  return <ContactForm topic={typeof sp.topic === "string" ? sp.topic : "gift"} />;
}

export default function ContactPage({ searchParams }: PageProps<"/contact">) {
  return (
    <div className="flex min-h-screen flex-col bg-ivory text-ink">
      <SiteHeader />
      <main className="section-wrap grid flex-1 grid-cols-1 gap-12 py-12 md:py-20 lg:grid-cols-[1fr_1.25fr] lg:gap-20">
        <div className="flex flex-col gap-6">
          <div className="label-caps text-gold">Contact</div>
          <h1 className="m-0 font-serif text-[42px] leading-[1.03] font-medium md:text-[60px]">Write to us.</h1>
          <p className="m-0 max-w-[440px] text-[17px] leading-relaxed text-muted">
            A real person reads every message and replies by email, usually within a day.
          </p>
          <p className="m-0 max-w-[440px] text-[15px] leading-relaxed text-muted">
            Got a Salut gift and lost the email? <Link href="/redeem" className="text-ink">Get your link again</Link>. Quick answers are in the{" "}
            <Link href="/how-it-works#faq" className="text-ink">FAQ</Link>.
          </p>
        </div>
        <Suspense fallback={<div className="h-[420px] animate-pulse bg-sand" />}>
          <Form searchParams={searchParams} />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
