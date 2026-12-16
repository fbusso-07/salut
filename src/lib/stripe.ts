import "server-only";
import Stripe from "stripe";

// Stripe in TEST mode: the secret key (sk_test_...) lives only in Vercel's environment variables.
export function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("STRIPE_SECRET_KEY is not set");
  return new Stripe(key);
}
