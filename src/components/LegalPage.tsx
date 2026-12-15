import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export default function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-ivory text-ink">
      <SiteHeader />
      <main className="mx-auto w-full max-w-[760px] px-8 pt-6 pb-20 leading-relaxed [&_h2]:mt-8 [&_h2]:font-serif [&_h2]:text-[28px] [&_h2]:font-medium [&_p]:text-muted [&_li]:text-muted">
        <h1 className="font-serif text-[48px] font-medium">{title}</h1>
        <p><i>Salut is a student project (AI class final project). Payments run in Stripe test mode and no real money is charged.</i></p>
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
