import { Suspense } from "react";
import { formatUSD, perPerson, suggestedFriends } from "@/lib/catalog";
import { getPublicCatalog } from "@/lib/publicCatalog";

// Real prices from the catalog (cached read, refreshed every few minutes), so showcase cards show current prices.
async function getPrices() {
  return new Map((await getPublicCatalog()).map((r) => [r.slug, r.cents]));
}

async function Price({ slug, children }: { slug: string; children: (from: string, each: string, friends: number) => React.ReactNode }) {
  const cents = (await getPrices()).get(slug);
  if (cents == null) return null;
  return <>{children(formatUSD(cents), perPerson(cents), suggestedFriends(cents))}</>;
}

// "From US$X" and "US$Y each" for the suggested number of friends, rendered by the caller's layout
export default function ItemPrice(props: { slug: string; children: (from: string, each: string, friends: number) => React.ReactNode }) {
  return (
    <Suspense fallback={<span className="opacity-0">From US$0</span>}>
      <Price {...props} />
    </Suspense>
  );
}
