/* eslint-disable @next/next/no-img-element */
// Shows the item's photo (from Supabase Storage, added in step 3) or an elegant placeholder.
export default function PhotoBox({ src, label, className = "" }: { src: string | null; label: string; className?: string }) {
  if (src) {
    return <img src={src} alt={label} className={`w-full object-cover ${className}`} />;
  }
  return (
    <div className={`flex items-end bg-[#EDE7DA] p-3 ${className}`}>
      <span className="text-[11px] tracking-[0.14em] text-[#5C574D]">PHOTO · {label.toUpperCase()}</span>
    </div>
  );
}
