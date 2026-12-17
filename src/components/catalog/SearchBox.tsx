// Search the collection. A plain GET form: works without JavaScript and the result has its own shareable link (/gifts?q=wine).
export default function SearchBox({ defaultValue = "", autoFocus = false }: { defaultValue?: string; autoFocus?: boolean }) {
  return (
    <form action="/gifts" role="search" className="flex w-full max-w-[560px] items-center gap-2 rounded-full border border-line bg-white py-1.5 pr-1.5 pl-5 focus-within:border-forest">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" className="shrink-0 text-muted">
        <circle cx="11" cy="11" r="7" />
        <path d="M20 20l-3.5-3.5" />
      </svg>
      <label htmlFor="gift-search" className="sr-only">Search gifts</label>
      <input
        id="gift-search"
        name="q"
        type="search"
        defaultValue={defaultValue}
        autoFocus={autoFocus}
        maxLength={60}
        placeholder="Spa, wine, balloon, Buenos Aires…"
        className="min-w-0 flex-1 bg-transparent py-2 text-[15px] outline-none placeholder:text-muted/80"
      />
      <button type="submit" className="rounded-full bg-forest px-5 py-2.5 text-[14px] font-medium text-ivory hover:bg-ink">Search</button>
    </form>
  );
}
