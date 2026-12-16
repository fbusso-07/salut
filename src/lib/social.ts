// Light social layer: member levels, birthdays and the birthday reminder emails.
// The pure helpers (levelFor, daysUntilBirthday, parseHandle...) have no server imports so tests can run them.


// ---------- Member levels (by funded gifts organized) ----------
export type LevelKey = "invite" | "habitue" | "maison";
export type Level = {
  key: LevelKey;
  label: string;
  dots: number; // 1–3 gold dots
  next: { key: LevelKey; label: string; remaining: number } | null;
  progress: number; // 0–1 toward the next level (1 at the top)
};

export const LEVELS: { key: LevelKey; label: string; min: number }[] = [
  { key: "invite", label: "Invité", min: 0 },
  { key: "habitue", label: "Habitué", min: 2 },
  { key: "maison", label: "Maison", min: 5 },
];
export const LEVEL_LABEL: Record<LevelKey, string> = { invite: "Invité", habitue: "Habitué", maison: "Maison" };
export const LEVEL_RANK: Record<LevelKey, number> = { invite: 1, habitue: 2, maison: 3 };

export function levelFor(fundedGiftsOrganized: number): Level {
  const n = Math.max(0, Math.floor(fundedGiftsOrganized || 0));
  let i = 0;
  while (i + 1 < LEVELS.length && n >= LEVELS[i + 1].min) i++;
  const cur = LEVELS[i];
  const nxt = LEVELS[i + 1];
  if (!nxt) return { key: cur.key, label: cur.label, dots: i + 1, next: null, progress: 1 };
  return {
    key: cur.key,
    label: cur.label,
    dots: i + 1,
    next: { key: nxt.key, label: nxt.label, remaining: nxt.min - n },
    progress: (n - cur.min) / (nxt.min - cur.min),
  };
}

// "2 more gifts to Maison" / "1 more gift to Habitué"
export function nextLevelText(level: Level) {
  if (!level.next) return "You've reached the top level";
  const r = level.next.remaining;
  return `${r} more ${r === 1 ? "gift" : "gifts"} to ${level.next.label}`;
}

// ---------- Birthdays (month + day only, never the year) ----------
export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export function isValidBirthday(month: number, day: number) {
  if (!Number.isInteger(month) || !Number.isInteger(day) || month < 1 || month > 12 || day < 1) return false;
  const max = month === 2 ? 29 : [4, 6, 9, 11].includes(month) ? 30 : 31;
  return day <= max;
}

const isLeap = (y: number) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
const utcDay = (y: number, m: number, d: number) => Date.UTC(y, m - 1, m === 2 && d === 29 && !isLeap(y) ? 28 : d);

// The next birthday on or after today: its date and the year it falls in. Feb 29 counts as Feb 28 in other years.
export function nextBirthday(month: number, day: number, todayIso: string) {
  const [y, m, d] = todayIso.slice(0, 10).split("-").map(Number);
  const today = Date.UTC(y, m - 1, d);
  let year = y;
  let when = utcDay(year, month, day);
  if (when < today) {
    year += 1;
    when = utcDay(year, month, day);
  }
  return { year, days: Math.round((when - today) / 86_400_000) };
}

// Days until the next birthday (0 = today). Pure: pass today in as "YYYY-MM-DD".
export function daysUntilBirthday(month: number, day: number, todayIso: string) {
  return nextBirthday(month, day, todayIso).days;
}

export function birthdayLabel(month: number, day: number) {
  return `${MONTHS[month - 1]} ${day}`;
}

export function inDaysText(days: number) {
  if (days === 0) return "today";
  if (days === 1) return "tomorrow";
  return `in ${days} days`;
}

// ---------- Handles ----------
export const HANDLE_RE = /^[a-z0-9_]{3,24}$/;
export function parseHandle(raw: string) {
  const h = raw.trim().replace(/^@/, "").toLowerCase();
  return HANDLE_RE.test(h) ? h : null;
}

// "Caro, Juli and 6 more" (first names only)
// "franco busso" -> "Franco Busso" (names typed all lowercase look careless on a luxury page; mixed case is kept)
export function niceName(name: string) {
  const t = name.trim();
  if (t !== t.toLowerCase()) return t;
  return t.replace(/(^|[\s'-])(\p{L})/gu, (_, sep: string, ch: string) => sep + ch.toUpperCase());
}

export function giversText(names: string[]) {
  const first = names.map((n) => n.trim().split(/\s+/)[0]).filter(Boolean);
  if (first.length === 0) return "friends";
  if (first.length === 1) return first[0];
  if (first.length === 2) return `${first[0]} and ${first[1]}`;
  return `${first[0]}, ${first[1]} and ${first.length - 2} more`;
}

// A Moment can only be shared after the experience: the venue marked it used, or the booked date has passed.
export function experienceHappened(voucher: { status: string; booking_at: string | null }, nowMs: number) {
  if (voucher.status === "redeemed") return true;
  return !!voucher.booking_at && Date.parse(voucher.booking_at) < nowMs;
}
