import Link from "next/link";
import { Suspense } from "react";
import Loading from "@/components/Loading";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import Catalog, { type Filters } from "@/app/gifts/Catalog";

// A collection page of its own (one occasion or one city), so Google and shared links land on exactly the right gifts.
export default function CollectionLanding({
  eyebrow,
  title,
  text,
  filters,
  siblings,
}: {
  eyebrow: string;
  title: string;
  text: string;
  filters: Filters;
  siblings: { href: string; label: string; active: boolean }[];
}) {
  return (
    <div className="min-h-screen bg-ivory text-ink">
      <SiteHeader />
      <main>
        <header className="section-wrap flex flex-col gap-5 pt-10 pb-8 md:pt-16 md:pb-10">
          <nav aria-label="Breadcrumb" className="label-caps text-muted">
            <Link href="/gifts" className="text-muted no-underline hover:text-ink">The collection</Link> <span aria-hidden="true">/</span> {eyebrow}
          </nav>
          <h1 className="m-0 max-w-[820px] font-serif text-[42px] leading-[1.03] font-medium md:text-[68px]">{title}</h1>
          <p className="m-0 max-w-[560px] text-[16px] leading-relaxed text-muted md:text-[17px]">{text}</p>
          <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pt-2 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0">
            {siblings.map((s) => (
              <Link
                key={s.href}
                href={s.href}
                aria-current={s.active ? "page" : undefined}
                className={`inline-flex h-10 shrink-0 items-center rounded-full border px-4 text-[13px] whitespace-nowrap no-underline ${
                  s.active ? "border-forest bg-forest text-ivory" : "border-line text-ink hover:border-ink"
                }`}
              >
                {s.label}
              </Link>
            ))}
          </div>
        </header>
        <div className="section-wrap pb-20 md:pb-28">
          <Suspense fallback={<Loading variant="grid" label="Loading the gifts" />}>
            <Catalog filters={filters} showFilters={false} />
          </Suspense>
          <div className="mt-14 flex flex-col items-center gap-3 text-center">
            <p className="m-0 text-[15px] text-muted">Want to narrow it down by level or type?</p>
            <Link href={`/gifts?${new URLSearchParams(Object.entries(filters).filter(([, v]) => v) as [string, string][]).toString()}`} className="btn-outline">
              Open in the full collection
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
