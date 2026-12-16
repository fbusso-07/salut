import { Suspense } from "react";
import PhotoBox from "@/components/PhotoBox";
import { getPublicCatalog } from "@/lib/publicCatalog";

// All catalog photos come from one cached read (see publicCatalog.ts)
async function getPhotos() {
  return new Map((await getPublicCatalog()).map((r) => [r.slug, r.photo]));
}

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
