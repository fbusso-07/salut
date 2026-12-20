import Link from "next/link";
import { Suspense } from "react";
import Loading from "@/components/Loading";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import SearchBox from "@/components/catalog/SearchBox";
import RecentlyViewed from "@/components/catalog/RecentlyViewed";
import Catalog, { parseFilters } from "./Catalog";
import { getSearchIndex } from "@/lib/publicCatalog";

// Catalog page: every experience and premium gift, read live from the Supabase database.
// Browse by occasion, type, city and level, or search. Unfiltered it shows Airbnb-style rows by city.

export const metadata = {
  title: "Gifts — Salut",
  description: "Group gifts of real experiences and pieces to keep in New York, Buenos Aires and Mendoza. Browse by occasion, type, city and level.",
};

export default function GiftsPage(props: PageProps<"/gifts">) {
  return (
    <div className="min-h-screen bg-ivory text-ink">
      <SiteHeader />
      <main>
        <header className="section-wrap pt-10 pb-8 md:pt-16 md:pb-12">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between md:gap-10">
            <div className="flex max-w-[720px] flex-col gap-5">
              <div className="label-caps text-gold">The collection</div>
              <h1 className="m-0 font-serif text-[44px] leading-[1.02] font-medium md:text-[72px]">Choose the gift</h1>
              <p className="m-0 max-w-[540px] text-[16px] leading-relaxed text-muted md:text-[17px]">
                Experiences with a real date and pieces to keep, from houses we trust. Prices are all-inclusive; the amount each is a suggestion, and every friend can give what they like.
              </p>
            </div>
            <Link
              href="/quiz"
              className="label-caps inline-flex min-h-11 shrink-0 items-center self-start text-ink underline decoration-line underline-offset-[6px] hover:text-gold md:self-end"
            >
              Not sure? Ask the concierge
            </Link>
          </div>
        </header>

        {/* The live part (search, filters, items) streams in as soon as it's ready */}
        <div className="section-wrap pb-20 md:pb-28">
          <Suspense fallback={<Loading variant="grid" label="Loading the collection" />}>
            <Live searchParams={props.searchParams} />
          </Suspense>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

async function Live({ searchParams }: { searchParams: PageProps<"/gifts">["searchParams"] }) {
  const sp = await searchParams;
  const filters = parseFilters(sp);
  const index = await getSearchIndex();
  return (
    <div className="flex flex-col gap-6">
      <div id="search">
        <SearchBox defaultValue={filters.q} autoFocus={sp.focus === "search"} index={index} />
      </div>
      <RecentlyViewed className="pt-2" />
      <div>
        <Catalog filters={filters} />
      </div>
    </div>
  );
}
