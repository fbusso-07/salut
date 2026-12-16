/* eslint-disable @next/next/no-img-element */
// Shows the item's photo (from Supabase Storage) or a quiet branded placeholder in the same footprint.
// `loading="lazy"` is for photos far down a page (catalog grids); hero photos keep the default.
export default function PhotoBox({
  src,
  label,
  className = "",
  loading,
}: {
  src: string | null;
  label: string;
  className?: string;
  loading?: "lazy" | "eager";
}) {
  if (src) {
    return <img src={src} alt={label} loading={loading} decoding="async" className={`block w-full object-cover ${className}`} />;
  }
  return (
    <div role="img" aria-label={label} className={`flex w-full flex-col items-center justify-center gap-3 bg-sand p-4 text-center ${className}`}>
      <span aria-hidden="true" className="font-serif text-[34px] leading-none tracking-[0.3em] text-gold">S</span>
      <span aria-hidden="true" className="label-caps max-w-[80%] text-[10px] text-muted">{label}</span>
    </div>
  );
}
