import Stripe from "stripe";

let stripeClient: Stripe | null = null;

export function getStripe() {
  if (!process.env.STRIPE_API_KEY) {
    throw new Error("STRIPE_API_KEY is not configured");
  }

  if (!stripeClient) {
    stripeClient = new Stripe(process.env.STRIPE_API_KEY, {
      apiVersion: "2025-11-17.clover",
      typescript: true,
    });
  }

  return stripeClient;
}
