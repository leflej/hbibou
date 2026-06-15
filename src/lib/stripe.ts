import Stripe from "stripe";
import type { Plan } from "@prisma/client";

let stripeClient: Stripe | null = null;

export function getStripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  if (!stripeClient) {
    stripeClient = new Stripe(key);
  }
  return stripeClient;
}

export function isStripeConfigured() {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}

export function getPriceIdForPlan(plan: Plan): string | null {
  switch (plan) {
    case "STARTER":
      return process.env.STRIPE_PRICE_STARTER || null;
    case "PRO":
      return process.env.STRIPE_PRICE_PRO || null;
    case "AGENCY":
      return process.env.STRIPE_PRICE_AGENCY || null;
    default:
      return null;
  }
}

export function getPlanForPriceId(priceId: string): Plan | null {
  if (priceId === process.env.STRIPE_PRICE_STARTER) return "STARTER";
  if (priceId === process.env.STRIPE_PRICE_PRO) return "PRO";
  if (priceId === process.env.STRIPE_PRICE_AGENCY) return "AGENCY";
  return null;
}
