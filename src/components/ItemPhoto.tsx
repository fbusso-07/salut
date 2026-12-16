import { Suspense, cache } from "react";
import PhotoBox from "@/components/PhotoBox";
import { createClient } from "@/lib/supabase/server";

// Loads every catalog photo once per page view (cache), so several photo slots share one database call.
const getPhotos = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase.from("catalog_items").select("slug, photo_url").eq("active", true);
  return new Map((data ?? []).map((r) => [r.slug as string, r.photo_url as string | null]));
});

type Props = { slug: string; label: string; className?: string; sizes?: string; priority?: boolean; loading?: "lazy" | "eager" };

async function Photo({ slug, ...rest }: Props) {
  const photos = await getPhotos();
  return <PhotoBox src={photos.get(slug) ?? null} {...rest} />;
}

// Photo of a catalog item by its slug; shows the placeholder while loading or if there is no photo yet
export default function ItemPhoto(props: Props) {
  return (
    <Suspense fallback={<PhotoBox src={null} label={props.label} className={props.className} />}>
      <Photo {...props} />
    </Suspense>
  );
}
