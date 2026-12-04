"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { query } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { getStripe, PRO_PRICE_CENTS } from "@/lib/stripe";

async function siteUrl() {
  const h = await headers();
  const host = h.get("x-forwarded-host") || h.get("host");
  const proto = h.get("x-forwarded-proto") || (host?.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

// "Go Pro" button: create a Stripe Checkout page and send the user there.
export async function startCheckout() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.is_pro) redirect("/dashboard");

  let url;
  try {
    const base = await siteUrl();
    const session = await getStripe().checkout.sessions.create({
      mode: "subscription",
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "usd",
            unit_amount: PRO_PRICE_CENTS,
            recurring: { interval: "month" },
            product_data: {
              name: "Use It Up Pro",
              description: "Unlimited AI recipes from what's in your fridge.",
            },
          },
        },
      ],
      customer_email: user.email,
      client_reference_id: String(user.id),
      metadata: { user_id: String(user.id) },
      success_url: `${base}/dashboard?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${base}/dashboard?checkout=cancelled`,
    });
    url = session.url;
  } catch (err) {
    console.error("Stripe checkout failed:", err);
    redirect("/dashboard?checkout=error");
  }
  redirect(url);
}

// Called when Stripe sends the user back. We never trust the URL alone:
// we ask Stripe directly whether this checkout was paid and belongs to this user.
export async function confirmCheckout(sessionId, user) {
  if (!sessionId || !user || user.is_pro) return false;
  try {
    const session = await getStripe().checkout.sessions.retrieve(sessionId);
    const paid = session.status === "complete" && session.payment_status === "paid";
    if (!paid || session.client_reference_id !== String(user.id)) return false;
    await query(
      "UPDATE users SET is_pro = TRUE, stripe_customer_id = $2, stripe_subscription_id = $3 WHERE id = $1",
      [user.id, session.customer, session.subscription]
    );
    return true;
  } catch (err) {
    console.error("Stripe confirm failed:", err);
    return false;
  }
}
