import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";

// "Claim on first open". The first phone that taps "This is me" gets a secret saved in a cookie.
// The database keeps only a hash of it. Booking, changing the gift and the ticket need that cookie,
// so a forwarded link can show the surprise but can't use it.

export type ClaimState = "mine" | "unclaimed" | "other";

const cookieName = (token: string) => `salut_claim_${token.slice(0, 12)}`;
export const hashSecret = (secret: string) => createHash("sha256").update(secret).digest("hex");

export async function claimState(token: string, claimHash: string | null): Promise<ClaimState> {
  if (!claimHash) return "unclaimed";
  const secret = (await cookies()).get(cookieName(token))?.value;
  return secret && hashSecret(secret) === claimHash ? "mine" : "other";
}

// Creates the secret for this phone and saves it in a long-lived, httpOnly cookie. Returns its hash.
export async function newClaimSecret(token: string) {
  const secret = randomBytes(24).toString("hex");
  (await cookies()).set(cookieName(token), secret, { httpOnly: true, secure: true, sameSite: "lax", path: `/surprise/${token}`, maxAge: 60 * 60 * 24 * 400 });
  return hashSecret(secret);
}

// 6-digit code sent to the recipient's email. We keep only its hash (mixed with the voucher id).
export function newClaimCode() {
  return String(100000 + (randomBytes(4).readUInt32BE(0) % 900000));
}
export const hashCode = (voucherId: string, code: string) => createHash("sha256").update(`${voucherId}:${code}`).digest("hex");
