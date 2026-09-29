import Stripe from "stripe";

import { env } from "./env";

let client: Stripe | undefined;

export function stripe(): Stripe {
  return (client ??= new Stripe(env("STRIPE_SECRET_KEY")));
}

export function isMissingResource(error: unknown): boolean {
  return error instanceof Stripe.errors.StripeInvalidRequestError && error.code === "resource_missing";
}
