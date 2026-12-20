// Friends' money is collected for at most this many days (the Salut Guarantee refunds after the deadline)
export const MAX_COLLECT_DAYS = 60;

// Helpers for group gifts ("Regalos grupales")

export type GiftMode = "for_recipient" | "all_together";

// Short random code for the shareable link, e.g. /g/k3x9p2qa
export function newGiftSlug() {
  const alphabet = "abcdefghijkmnpqrstuvwxyz23456789"; // no look-alike characters (l, 1, o, 0)
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
}

// Suggested amount per person, rounded up to whole dollars
export function suggestedCents(goalCents: number, people: number) {
  return Math.ceil(goalCents / Math.max(people, 1) / 100) * 100;
}

// Amount chips on the gift page: the suggestion, a bit more, and a generous option
export function amountChips(goalCents: number, people: number) {
  const s = suggestedCents(goalCents, people);
  return [s, Math.ceil((s * 1.5) / 500) * 500, s * 2];
}

// Flexible amount: at least half the suggestion (and never under US$5)
export function minContributionCents(goalCents: number, people: number) {
  return Math.max(500, Math.ceil(suggestedCents(goalCents, people) / 2 / 100) * 100);
}

export function siteUrl() {
  return process.env.NEXT_PUBLIC_SITE_URL ?? "https://salut-beta.vercel.app";
}

export function whatsappShareUrl(text: string) {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

// Shows an email without revealing it: sofia.lopez@gmail.com -> s•••z@gmail.com
export function maskEmail(email: string) {
  const [user, domain] = email.split("@");
  if (!domain) return "•••";
  return `${user[0]}•••${user.length > 1 ? user[user.length - 1] : ""}@${domain}`;
}
