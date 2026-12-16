// Elegant placeholder while data loads (gray blocks that gently pulse, in Salut colors).
export default function Loading({ label = "Loading…", tone = "light" }: { label?: string; tone?: "light" | "dark" }) {
  const block = tone === "dark" ? "bg-ivory/10" : "bg-sand";
  return (
    <div className="flex w-full flex-col gap-4 py-8" role="status" aria-label={label}>
      <div className={`h-3 w-32 animate-pulse rounded ${block}`} />
      <div className={`h-10 w-3/4 max-w-[520px] animate-pulse rounded ${block}`} />
      <div className={`h-[220px] w-full animate-pulse rounded ${block}`} />
      <span className={`text-sm ${tone === "dark" ? "text-ivory/70" : "text-muted"}`}>{label}</span>
    </div>
  );
}
