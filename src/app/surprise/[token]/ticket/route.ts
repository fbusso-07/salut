import { PDFDocument, PDFName, PDFString, StandardFonts, degrees, rgb, type PDFPage } from "pdf-lib";
import QRCode from "qrcode";
import { getSurprise, giftPeople } from "@/lib/surprise";
import { formatUSD, peopleLabel } from "@/lib/catalog";
import { formatBooking } from "@/lib/booking";
import { claimState } from "@/lib/claim";

// GET /surprise/<token>/ticket -> a PDF ticket to show at the venue on the day.
// Same key as the surprise page: only someone with the secret link can download it.

const FOREST = rgb(0x1f / 255, 0x3d / 255, 0x2f / 255);
const GOLD = rgb(0x7a / 255, 0x5c / 255, 0x2e / 255);
const INK = rgb(0x14 / 255, 0x14 / 255, 0x14 / 255);
const MUTED = rgb(0x4a / 255, 0x48 / 255, 0x43 / 255);
const LINE = rgb(0xe6 / 255, 0xdf / 255, 0xd0 / 255);
const IVORY = rgb(0xfa / 255, 0xf7 / 255, 0xf0 / 255);

// The built-in PDF fonts only know Latin characters: drop anything else so the PDF never fails.
const safe = (t: string) => t.replace(/[→←✓]/g, "").replace(/[^\x20-\xFF–—‘’“”•]/g, "");

// A clickable link inside the PDF (opens in the phone's or computer's browser / Maps app).
function addLink(pdf: PDFDocument, page: PDFPage, url: string, x: number, y: number, w: number, h: number) {
  const annot = pdf.context.obj({
    Type: "Annot",
    Subtype: "Link",
    Rect: [x, y, x + w, y + h],
    Border: [0, 0, 0],
    A: { Type: "Action", S: "URI", URI: PDFString.of(url) },
  });
  const ref = pdf.context.register(annot);
  const annots = page.node.lookup(PDFName.of("Annots"));
  if (annots && "push" in annots) (annots as unknown as { push: (r: typeof ref) => void }).push(ref);
  else page.node.set(PDFName.of("Annots"), pdf.context.obj([ref]));
}

export async function GET(_req: Request, ctx: RouteContext<"/surprise/[token]/ticket">) {
  const { token } = await ctx.params;
  const s = await getSurprise(token);
  if (!s) return new Response("Not found", { status: 404 });
  // Only the phone that claimed the gift can download the ticket
  if ((await claimState(token, s.voucher.claim_hash)) !== "mine") return Response.redirect(new URL(`/surprise/${token}`, _req.url), 303);
  const { voucher, gift, item, friends } = s;
  const isExperience = item.kind === "experience";
  const venue = item.venues;

  const pdf = await PDFDocument.create();
  pdf.setTitle(`Salut ticket ${voucher.code}`);
  const page = pdf.addPage([612, 792]); // US Letter
  const serif = await pdf.embedFont(StandardFonts.TimesRoman);
  const sans = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const W = 612;
  const M = 48;

  // Header band
  page.drawRectangle({ x: 0, y: 692, width: W, height: 100, color: FOREST });
  page.drawText("SALUT", { x: M, y: 742, size: 26, font: serif, color: IVORY });
  page.drawText("Gifted together", { x: M, y: 718, size: 11, font: sans, color: rgb(0.85, 0.71, 0.47) });
  const kind = isExperience ? "EXPERIENCE TICKET" : "GIFT VOUCHER";
  page.drawText(kind, { x: W - M - bold.widthOfTextAtSize(kind, 10), y: 742, size: 10, font: bold, color: IVORY });

  // Title
  let y = 650;
  page.drawText(safe(`For ${gift.recipient_name}`).toUpperCase(), { x: M, y, size: 10, font: bold, color: GOLD });
  y -= 34;
  page.drawText(safe(item.title), { x: M, y, size: 28, font: serif, color: INK, maxWidth: 360 });
  y -= 22;
  page.drawText(safe(`${venue?.name ?? ""}${venue?.city ? ` · ${venue.city}` : ""}`), { x: M, y, size: 12, font: sans, color: MUTED });

  // QR with the voucher code (the venue can scan it or type the code)
  const qr = await QRCode.toBuffer(`SALUT ${voucher.code} ${voucher.booking_ref ?? ""}`.trim(), { type: "png", margin: 1, width: 300 });
  const qrImg = await pdf.embedPng(qr);
  page.drawImage(qrImg, { x: W - M - 130, y: 520, width: 130, height: 130 });
  page.drawText(voucher.code, { x: W - M - 130 + (130 - bold.widthOfTextAtSize(voucher.code, 12)) / 2, y: 504, size: 12, font: bold, color: INK });

  // A used ticket says so clearly, so it can't be used twice
  if (voucher.status === "redeemed") {
    const red = rgb(0.6, 0.1, 0.1);
    const angle = -12;
    const ox = W - M - 165, oy = 585; // stamp over the QR code
    const rad = (angle * Math.PI) / 180;
    const at = (dx: number, dy: number) => ({ x: ox + dx * Math.cos(rad) - dy * Math.sin(rad), y: oy + dx * Math.sin(rad) + dy * Math.cos(rad) });
    page.drawRectangle({ x: ox, y: oy, width: 170, height: 44, borderColor: red, borderWidth: 3, color: rgb(1, 1, 1), opacity: 0.9, rotate: degrees(angle) });
    const tw = bold.widthOfTextAtSize("USED", 28);
    page.drawText("USED", { ...at((170 - tw) / 2, 12), size: 28, font: bold, color: red, rotate: degrees(angle) });
  }

  // Details
  const rows: [string, string][] = [];
  if (isExperience) {
    rows.push(["Status", voucher.status === "redeemed" ? "Used - enjoyed at the venue" : voucher.booking_at ? "Booking confirmed" : "Not booked yet: choose a date on your Salut page"]);
    rows.push(["Date and time", voucher.booking_at ? `${formatBooking(voucher.booking_at)} (local time)` : "-"]);
    rows.push(["Booking number", voucher.booking_ref ?? "-"]);
    rows.push(["Guests", peopleLabel(giftPeople(s))]);
  } else {
    rows.push(["Status", voucher.status === "redeemed" ? "Delivered" : "Ready to deliver"]);
  }
  rows.push(["Name", gift.recipient_name]);
  rows.push(["Voucher code", voucher.code]);
  rows.push(["Venue", venue?.name ?? "-"]);
  rows.push(["Address", venue?.address ?? venue?.city ?? "-"]);
  rows.push(["Phone", venue?.phone ?? "-"]);
  if (item.includes?.length) rows.push(["Included", item.includes.join(", ")]);
  if (voucher.extra_credit_cents > 0) rows.push(["Extra credit", `${formatUSD(voucher.extra_credit_cents)} to use at ${venue?.name ?? "this venue"}`]);

  y = 480;
  page.drawLine({ start: { x: M, y: y + 16 }, end: { x: W - M, y: y + 16 }, thickness: 1, color: LINE });
  for (const [label, value] of rows) {
    page.drawText(label.toUpperCase(), { x: M, y, size: 8.5, font: bold, color: GOLD });
    page.drawText(safe(value), { x: M + 130, y, size: 11.5, font: sans, color: INK, maxWidth: W - 2 * M - 130, lineHeight: 14 });
    const lines = Math.ceil(sans.widthOfTextAtSize(safe(value), 11.5) / (W - 2 * M - 130));
    // Under the address: "Open in Google Maps" (only for a real place, not "delivered to your door")
    if (label === "Address" && venue?.address && /\d/.test(venue.address)) {
      const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${venue.name}, ${venue.address}`)}`;
      const linkText = "Open in Google Maps";
      const ly = y - 14 * Math.max(1, lines);
      const lw = bold.widthOfTextAtSize(linkText, 10);
      page.drawText(linkText, { x: M + 130, y: ly, size: 10, font: bold, color: FOREST });
      page.drawLine({ start: { x: M + 130, y: ly - 2 }, end: { x: M + 130 + lw, y: ly - 2 }, thickness: 0.6, color: FOREST });
      addLink(pdf, page, mapsUrl, M + 130, ly - 4, lw, 14);
      y -= 14;
    }
    y -= 14 * Math.max(1, lines) + 12;
    page.drawLine({ start: { x: M, y: y + 16 }, end: { x: W - M, y: y + 16 }, thickness: 0.5, color: LINE });
  }

  // From the friends (names only, never amounts)
  const names = friends.map((f) => f.name);
  const from = names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : names[0] ?? "your friends";
  y -= 16;
  page.drawText(safe(`From ${from}, with love.`), { x: M, y, size: 15, font: serif, color: FOREST, maxWidth: W - 2 * M });

  // How to use it
  page.drawRectangle({ x: M, y: 60, width: W - 2 * M, height: 70, color: rgb(0.953, 0.933, 0.89) });
  const how = isExperience
    ? "On the day, show this ticket (printed or on your phone) at the venue. They check the code in their Salut panel."
    : "Salut will contact you to deliver your gift. Keep this voucher and its code.";
  page.drawText("HOW TO USE IT", { x: M + 16, y: 108, size: 8.5, font: bold, color: GOLD });
  page.drawText(how, { x: M + 16, y: 90, size: 10.5, font: sans, color: INK, maxWidth: W - 2 * M - 32, lineHeight: 13 });
  page.drawText("Maison Salut · salut-beta.vercel.app", { x: M, y: 36, size: 8.5, font: sans, color: MUTED });

  const bytes = await pdf.save();
  return new Response(Buffer.from(bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="salut-ticket-${voucher.code}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}
