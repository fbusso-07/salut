import { notFound } from "next/navigation";
import CollectionLanding from "@/components/catalog/CollectionLanding";
import { CITIES } from "@/lib/catalog";

// /cities/new-york, /cities/buenos-aires, /cities/mendoza
export function generateStaticParams() {
  return CITIES.map((c) => ({ slug: c.id }));
}

export async function generateMetadata(props: PageProps<"/cities/[slug]">) {
  const { slug } = await props.params;
  const c = CITIES.find((x) => x.id === slug);
  return c ? { title: `Group gifts in ${c.label} — Salut`, description: c.text } : {};
}

export default async function CityPage(props: PageProps<"/cities/[slug]">) {
  const { slug } = await props.params;
  const c = CITIES.find((x) => x.id === slug);
  if (!c) notFound();
  return (
    <CollectionLanding
      eyebrow={c.label}
      title={`Group gifts in ${c.label}`}
      text={c.text}
      filters={{ city: c.id }}
      siblings={CITIES.map((x) => ({ href: `/cities/${x.id}`, label: x.label, active: x.id === c.id }))}
    />
  );
}
