import { notFound } from "next/navigation";
import CollectionLanding from "@/components/catalog/CollectionLanding";
import { OCCASIONS } from "@/lib/catalog";

// /occasions/birthday, /occasions/wedding, ... one page per occasion people give together for
export function generateStaticParams() {
  return OCCASIONS.map((o) => ({ slug: o.id }));
}

export async function generateMetadata(props: PageProps<"/occasions/[slug]">) {
  const { slug } = await props.params;
  const o = OCCASIONS.find((x) => x.id === slug);
  return o ? { title: `${o.title} — Salut`, description: o.text } : {};
}

export default async function OccasionPage(props: PageProps<"/occasions/[slug]">) {
  const { slug } = await props.params;
  const o = OCCASIONS.find((x) => x.id === slug);
  if (!o) notFound();
  return (
    <CollectionLanding
      eyebrow={o.label}
      title={o.title}
      text={o.text}
      filters={{ occasion: o.id }}
      siblings={OCCASIONS.map((x) => ({ href: x.id === "team" ? "/teams" : `/occasions/${x.id}`, label: x.label, active: x.id === o.id }))}
    />
  );
}
