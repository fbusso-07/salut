import Link from "next/link";

type FooterLink = { href: string; label: string; external?: boolean };

const COLUMNS: { title: string; links: FooterLink[] }[] = [
  {
    title: "Gifts for",
    links: [
      { href: "/occasions/birthday", label: "Birthdays" },
      { href: "/occasions/wedding", label: "Weddings" },
      { href: "/occasions/anniversary", label: "Anniversaries" },
      { href: "/occasions/farewell", label: "Farewells" },
      { href: "/occasions/thanks", label: "Thank you" },
      { href: "/teams", label: "Teams & offices" },
    ],
  },
  {
    title: "Cities",
    links: [
      { href: "/cities/new-york", label: "New York" },
      { href: "/cities/buenos-aires", label: "Buenos Aires" },
      { href: "/cities/mendoza", label: "Mendoza" },
    ],
  },
  {
    title: "Salut",
    links: [
      { href: "/how-it-works", label: "How it works" },
      { href: "/how-it-works#guarantee", label: "Salut Guarantee" },
      { href: "/standard", label: "The Salut Standard" },
      { href: "/quiz", label: "Concierge" },
      { href: "/redeem", label: "Got a Salut gift?" },
    ],
  },
  {
    title: "Account",
    links: [
      { href: "/account", label: "My profile" },
      { href: "/account/wishlist", label: "My wishlist" },
      { href: "/account/settings", label: "Settings" },
    ],
  },
  {
    title: "Venues",
    links: [
      { href: "/venues", label: "List your experience" },
      { href: "/venue", label: "Venue login" },
    ],
  },
  {
    title: "Help",
    links: [
      { href: "/how-it-works#faq", label: "FAQ" },
      { href: "/contact", label: "Contact" },
      { href: "/privacy", label: "Privacy" },
      { href: "/terms", label: "Terms" },
    ],
  },
];

const linkClass = "text-[15px] text-muted no-underline transition-colors hover:text-ink";

export default function SiteFooter() {
  return (
    <footer className="cv-auto mt-auto border-t border-line bg-sand">
      <div className="section-wrap pt-16 pb-10 md:pt-24">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1fr_2.6fr]">
          <div className="flex flex-col gap-4">
            <Link href="/" className="pl-[0.3em] font-serif text-[44px] leading-none font-semibold tracking-[0.3em] text-ink no-underline md:text-[64px]">
              SALUT
            </Link>
            <p className="m-0 max-w-[320px] text-[15px] leading-relaxed text-muted">
              Group gifts of real experiences and pieces to keep. Everyone chips in, Salut takes care of the rest.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 xl:grid-cols-6">
            {COLUMNS.map((col) => (
              <div key={col.title} className="flex flex-col gap-4">
                <div className="label-caps text-ink">{col.title}</div>
                <ul className="m-0 flex list-none flex-col gap-3 p-0">
                  {col.links.map((l) => (
                    <li key={l.label}>
                      {l.external ? (
                        <a href={l.href} className={linkClass}>{l.label}</a>
                      ) : (
                        <Link href={l.href} className={linkClass}>{l.label}</Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-16 flex flex-col gap-2 border-t border-line pt-6 text-[13px] text-muted sm:flex-row sm:justify-between">
          <span>© 2026 Maison Salut · Gifted together</span>
          <span>Prices in US$</span>
        </div>
      </div>
    </footer>
  );
}
