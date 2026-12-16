// Skeletons shown while data streams in. Each variant mirrors the layout it stands in for,
// so the page doesn't jump when the real content arrives. Pulse is off for reduced motion.
type Variant = "page" | "grid" | "detail" | "form";

function Block({ className = "", dark = false }: { className?: string; dark?: boolean }) {
  return <div aria-hidden="true" className={`animate-pulse motion-reduce:animate-none ${dark ? "bg-ivory/10" : "bg-sand"} ${className}`} />;
}

export default function Loading({
  label = "Loading…",
  tone = "light",
  variant = "page",
}: {
  label?: string;
  tone?: "light" | "dark";
  variant?: Variant;
}) {
  const dark = tone === "dark";
  return (
    <div className="w-full py-8" role="status" aria-live="polite">
      <span className="sr-only">{label}</span>

      {variant === "page" && (
        <div className="flex flex-col gap-5">
          <Block dark={dark} className="h-3 w-28" />
          <Block dark={dark} className="h-10 w-3/4 max-w-[520px]" />
          <Block dark={dark} className="h-4 w-2/3 max-w-[420px]" />
          <Block dark={dark} className="mt-4 h-[240px] w-full" />
        </div>
      )}

      {variant === "grid" && (
        <div className="flex flex-col gap-10">
          <div className="flex flex-wrap gap-2">
            {["w-20", "w-28", "w-24", "w-24", "w-32"].map((w, i) => (
              <Block key={i} dark={dark} className={`h-11 rounded-full ${w}`} />
            ))}
          </div>
          <div className="grid grid-cols-1 gap-x-5 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className={`flex-col gap-4 ${["flex", "hidden sm:flex", "hidden lg:flex"][i]}`}>
                <Block dark={dark} className="aspect-[4/5] w-full" />
                <Block dark={dark} className="h-3 w-24" />
                <Block dark={dark} className="h-7 w-3/4" />
                <Block dark={dark} className="h-4 w-1/2" />
              </div>
            ))}
          </div>
        </div>
      )}

      {variant === "detail" && (
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
          <Block dark={dark} className="aspect-[4/3] w-full lg:aspect-[4/5]" />
          <div className="flex flex-col gap-5">
            <Block dark={dark} className="h-3 w-32" />
            <Block dark={dark} className="h-12 w-5/6" />
            <Block dark={dark} className="h-4 w-full" />
            <Block dark={dark} className="h-4 w-2/3" />
            <Block dark={dark} className="mt-4 h-24 w-full" />
            <Block dark={dark} className="h-14 w-full rounded-full" />
          </div>
        </div>
      )}

      {variant === "form" && (
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_360px] lg:gap-16">
          <div className="flex flex-col gap-10">
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex flex-col gap-4 border-t border-line pt-8">
                <Block dark={dark} className="h-3 w-24" />
                <Block dark={dark} className="h-8 w-1/2" />
                <Block dark={dark} className="h-12 w-full" />
              </div>
            ))}
          </div>
          <Block dark={dark} className="hidden h-[420px] w-full lg:block" />
        </div>
      )}

      <p aria-hidden="true" className={`label-caps mt-6 mb-0 ${dark ? "text-ivory/70" : "text-muted"}`}>{label}</p>
    </div>
  );
}
