import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import QuizForm from "./QuizForm";

// Screen 4: "Help me choose". The AI quiz (OpenAI) that recommends 3 gifts from the real catalog.

export const metadata = { title: "Help me choose — Salut" };

export default function QuizPage() {
  return (
    <div className="min-h-screen bg-ivory text-ink">
      <SiteHeader />
      <main className="mx-auto w-full max-w-[1080px] px-8 pt-4 pb-20">
        <div className="text-xs font-semibold tracking-[0.24em] text-gold">YOUR GIFT CONCIERGE · AI</div>
        <h1 className="mt-3 mb-2 font-serif text-[44px] leading-[1.05] font-medium md:text-[56px]">Not sure what to give?</h1>
        <p className="m-0 mb-10 max-w-[560px] leading-normal text-muted">
          Five quick questions. Our AI reads Salut&apos;s real collection and suggests the three gifts that fit best.
        </p>
        <QuizForm />
      </main>
      <SiteFooter />
    </div>
  );
}
