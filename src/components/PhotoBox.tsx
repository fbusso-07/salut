/* eslint-disable @next/next/no-img-element */
import { getImageProps } from "next/image";

// Shows the item's photo (from Supabase Storage) or a quiet branded placeholder in the same footprint.
// Photos go through Next's image optimizer: the browser gets a WebP/AVIF copy sized to the screen
// (srcSet + sizes) instead of the multi-MB original. Only src/srcSet/sizes are kept from
// getImageProps so the existing CSS (h-full, aspect-*) keeps controlling the layout.
// `loading="lazy"` is for photos far down a page; `priority` is for the one big photo at the top.
const STORAGE = "https://gdskslttxcxjptcrkadw.supabase.co/storage/v1/object/public/";
// Home mood photos come from Pexels (free license, no attribution required); allowed in next.config.ts
const PEXELS = "https://images.pexels.com/photos/";

export function optimizedSrc(src: string, sizes: string) {
  if (!src.startsWith(STORAGE) && !src.startsWith(PEXELS)) return { src };
  const { props } = getImageProps({ src, alt: "", width: 1600, height: 1200, sizes, quality: 75 });
  return { src: props.src, srcSet: props.srcSet, sizes: props.sizes };
}

export default function PhotoBox({
  src,
  label,
  className = "",
  loading,
  sizes = "100vw",
  priority = false,
}: {
  src: string | null;
  label: string;
  className?: string;
  loading?: "lazy" | "eager";
  sizes?: string;
  priority?: boolean;
}) {
  if (src) {
    return (
      <img
        {...optimizedSrc(src, sizes)}
        alt={label}
        loading={priority ? "eager" : loading}
        fetchPriority={priority ? "high" : undefined}
        decoding="async"
        className={`block w-full object-cover ${className}`}
      />
    );
  }
  return (
    <div role="img" aria-label={label} className={`flex w-full flex-col items-center justify-center gap-3 bg-sand p-4 text-center ${className}`}>
      <span aria-hidden="true" className="font-serif text-[34px] leading-none tracking-[0.3em] text-gold">S</span>
      <span aria-hidden="true" className="label-caps max-w-[80%] text-[10px] text-muted">{label}</span>
    </div>
  );
}
