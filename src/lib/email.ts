import "server-only";

// Sends an email with Resend (https://resend.com) through its REST API.
// If RESEND_API_KEY is missing, it does nothing (the app keeps working without emails).
// Without a verified domain, Resend only delivers to the email of the Resend account owner.
export async function sendEmail(to: string, subject: string, html: string) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return { ok: false, reason: "no key" as string | undefined };
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: process.env.EMAIL_FROM ?? "Salut <onboarding@resend.dev>", to: [to], subject, html }),
  });
  if (!res.ok) console.error("Resend error", res.status, await res.text());
  return { ok: res.ok, reason: res.ok ? undefined : `status ${res.status}` };
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

// Simple email in Salut's style: ivory background, serif title, green button.
export function emailLayout(title: string, paragraphs: string[], button?: { label: string; url: string }, footerLink?: { label: string; url: string }) {
  return `<!doctype html><html><body style="margin:0;background:#FAF7F0;font-family:Helvetica,Arial,sans-serif;color:#141414">
  <div style="max-width:560px;margin:0 auto;padding:40px 28px">
    <div style="font-family:Georgia,serif;font-size:24px;letter-spacing:6px">SALUT</div>
    <h1 style="font-family:Georgia,serif;font-weight:normal;font-size:32px;line-height:1.15;margin:28px 0 16px">${esc(title)}</h1>
    ${paragraphs.map((p) => `<p style="font-size:16px;line-height:1.5;color:#4A4843;margin:0 0 14px">${esc(p)}</p>`).join("")}
    ${button ? `<a href="${button.url}" style="display:inline-block;margin-top:12px;background:#1F3D2F;color:#FAF7F0;text-decoration:none;padding:16px 28px;border-radius:999px;font-size:16px">${esc(button.label)}</a>` : ""}
    <p style="font-family:Georgia,serif;font-style:italic;font-size:18px;color:#1F3D2F;margin:36px 0 0">Salut!</p>
    <p style="font-size:12px;color:#4A4843;margin-top:16px">Maison Salut · Gifted together${footerLink ? ` · <a href="${footerLink.url}" style="color:#4A4843">${esc(footerLink.label)}</a>` : ""}</p>
  </div></body></html>`;
}
