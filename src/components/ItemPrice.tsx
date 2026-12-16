import { Suspense, cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { formatUSD, perPerson } from "@/lib/catalog";

// Real prices from the catalog (one database call per page view), so showcase cards never show an old price.
const getPrices = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase.from("catalog_items").select("slug, price_cents").eq("active", true);
  return new Map((data ?? []).map((r) => [r.slug as string, r.price_cents as number]));
});

async function Price({ slug, children }: { slug: string; children: (from: string, each: string) => React.ReactNode }) {
  const cents = (await getPrices()).get(slug);
  if (cents == null) return null;
  return <>{children(formatUSD(cents), perPerson(cents))}</>;
}

// "From US$X" and "US$Y each" for 10 friends, rendered by the caller's layout
export default function ItemPrice(props: { slug: string; children: (from: string, each: string) => React.ReactNode }) {
  return (
    <Suspense fallback={<span className="opacity-0">From US$0</span>}>
      <Price {...props} />
    </Suspense>
  );
}
