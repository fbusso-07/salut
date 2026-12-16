// Booking times are the venue's local time ("wall time"). We store them as if they were UTC
// and always show them in UTC, so 8:00 PM chosen is 8:00 PM shown, wherever the server runs.
export function wallTimeToIso(value: string) {
  const d = new Date(`${value}:00Z`);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function formatBooking(iso: string, style: "full" | "medium" = "full") {
  return new Date(iso).toLocaleString("en-US", { dateStyle: style, timeStyle: "short", timeZone: "UTC" });
}

export function formatBookingDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", { dateStyle: "medium", timeZone: "UTC" });
}

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export function newBookingRef() {
  let s = "BK-";
  for (let i = 0; i < 6; i++) s += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
  return s;
}
