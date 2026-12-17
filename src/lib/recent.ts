// "Recently viewed" lives only in this browser (localStorage): no account, nothing sent to the server.
export type RecentItem = { slug: string; title: string; photo: string | null; cents: number };
const KEY = "salut:recent";
const MAX = 8;

export function readRecent(): RecentItem[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(raw) ? raw.filter((r) => r && typeof r.slug === "string").slice(0, MAX) : [];
  } catch {
    return [];
  }
}

export function pushRecent(item: RecentItem) {
  try {
    const next = [item, ...readRecent().filter((r) => r.slug !== item.slug)].slice(0, MAX);
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage full or blocked: nothing to do */
  }
}
