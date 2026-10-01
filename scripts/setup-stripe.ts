// Creates or updates the Stripe catalog and Customer Portal. Safe to rerun.
import Stripe from "stripe";

import { PAID_PLANS, PLANS } from "../src/lib/plans.ts";

const appOrigin = process.env.APP_ORIGIN;
if (!process.env.STRIPE_SECRET_KEY || !appOrigin) throw new Error("Set STRIPE_SECRET_KEY and APP_ORIGIN");
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const priceIds: string[] = [];
let productId: string | undefined;
for (const plan of PAID_PLANS) {
  const { lookupKey, monthlyPrice, name } = PLANS[plan];
  const existing = await stripe.prices.list({ lookup_keys: [lookupKey], active: true, limit: 1 });
  let price = existing.data[0];
  if (!price) {
    productId ??= (await stripe.products.create({ name: "Northstar" })).id;
    price = await stripe.prices.create({
      product: productId,
      nickname: name,
      currency: "usd",
      unit_amount: monthlyPrice * 100,
      recurring: { interval: "month" },
      tax_behavior: "exclusive",
      lookup_key: lookupKey,
    });
  } else if (price.unit_amount !== monthlyPrice * 100 || price.currency !== "usd" || price.recurring?.interval !== "month") {
    // Moving the lookup key to a new price would make subscribers on this one resolve to Free.
    throw new Error(`${name} price ${price.id} no longer matches src/lib/plans.ts. Migrate subscribers before changing it.`);
  }
  productId ??= typeof price.product === "string" ? price.product : price.product.id;
  priceIds.push(price.id);
  console.log(`${name}: ${price.id}`);
}

const features: Stripe.BillingPortal.ConfigurationCreateParams.Features = {
  customer_update: { enabled: true, allowed_updates: ["address", "name", "tax_id"] },
  invoice_history: { enabled: true },
  payment_method_update: { enabled: true },
  subscription_cancel: { enabled: true, mode: "at_period_end", proration_behavior: "none" },
  subscription_update: {
    enabled: true,
    default_allowed_updates: ["price"],
    proration_behavior: "always_invoice",
    schedule_at_period_end: { conditions: [{ type: "decreasing_item_amount" }] },
    products: [{ product: productId!, prices: priceIds }],
  },
};
const params = { default_return_url: `${appOrigin}/settings/billing`, features, metadata: { app: "northstar" } };
const configurations = await stripe.billingPortal.configurations.list({ limit: 100 });
const existing = configurations.data.find((configuration) => configuration.metadata?.app === "northstar");
const portal = existing
  ? await stripe.billingPortal.configurations.update(existing.id, params)
  : await stripe.billingPortal.configurations.create(params);

console.log(`STRIPE_PORTAL_CONFIGURATION_ID=${portal.id}`);
