import Link from "next/link";

export default function SiteFooter() {
  return (
    <footer id="venues" className="mx-auto flex w-full max-w-[1240px] flex-wrap justify-between gap-6 px-8 py-12 text-sm text-muted">
      <div className="font-serif text-[22px] tracking-[0.28em] text-ink">SALUT</div>
      <div className="flex flex-wrap gap-6">
        <Link href="/venue" className="text-muted">For venues: list your experience for free</Link>
        <span>Help</span>
        <Link href="/privacy" className="text-muted">Privacy</Link>
        <Link href="/terms" className="text-muted">Terms</Link>
      </div>
      <div>© 2026 Maison Salut</div>
    </footer>
  );
}
