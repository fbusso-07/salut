import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import QuizForm from "./QuizForm";

// Screen 4: "Help me choose". The AI quiz (OpenAI) that recommends 3 gifts from the real catalog.

export const metadata = {
  title: "Help me choose — Salut",
  description: "Answer five quick questions and the Salut concierge suggests three group gifts from the real collection.",
};

export default function QuizPage() {
  return (
    <div className="min-h-screen bg-ivory text-ink">
      <SiteHeader />
      <main className="section-wrap pt-10 pb-20 md:pt-16 md:pb-28">
        <header className="mx-auto mb-10 flex w-full max-w-[680px] flex-col gap-5 md:mb-14">
          <div className="label-caps text-gold">The Salut concierge</div>
          <h1 className="m-0 font-serif text-[44px] leading-[1.02] font-medium md:text-[64px]">Not sure what to give?</h1>
          <p className="m-0 max-w-[540px] text-[16px] leading-relaxed text-muted md:text-[17px]">
            Five quick questions. Our concierge reads Salut&apos;s real collection and suggests the three gifts that fit best.
          </p>
        </header>
        <QuizForm />
      </main>
      <SiteFooter />
    </div>
  );
}
