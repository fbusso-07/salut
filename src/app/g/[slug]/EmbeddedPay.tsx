"use client";

import { useMemo } from "react";
import { loadStripe } from "@stripe/stripe-js";
import { EmbeddedCheckoutProvider, EmbeddedCheckout } from "@stripe/react-stripe-js";

// Stripe's secure card form, shown inside the gift page. Stripe's code is only loaded when a friend taps Pay.
// When the payment goes through, Stripe sends the page to ?paid=<id> (the thank-you), same as before.
export default function EmbeddedPay({ clientSecret, onBack }: { clientSecret: string; onBack: () => void }) {
  const stripe = useMemo(() => loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!), []);
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <span className="label-caps text-gold">Secure payment by Stripe</span>
        <button type="button" onClick={onBack} className="cursor-pointer border-0 bg-transparent p-0 text-sm text-muted underline underline-offset-4 hover:text-ink">
          Change amount
        </button>
      </div>
      <div className="min-h-[420px] overflow-hidden rounded-[3px] border border-line bg-white">
        <EmbeddedCheckoutProvider stripe={stripe} options={{ clientSecret }}>
          <EmbeddedCheckout />
        </EmbeddedCheckoutProvider>
      </div>
    </div>
  );
}
