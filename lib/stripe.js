import Stripe from "stripe";

// STRIPE_SECRET_KEY lives in Vercel's environment variables, never in the code.
// Test keys start with sk_test_ (no real money); live keys start with sk_live_.
export function getStripe() {
  if (!process.env.STRIPE_SECRET_KEY) {
    throw new Error("STRIPE_SECRET_KEY is not set. Add it in Vercel environment variables.");
  }
  return new Stripe(process.env.STRIPE_SECRET_KEY);
}

export const PRO_PRICE_CENTS = 100; // $1.00 / month
