import type { Account } from "./account";
import { db, transaction } from "./db";
import { env } from "./env";
import { type PaidPlan, type Plan, PLANS, planForSubscriptions } from "./plans";
import { stripe } from "./stripe";

/**
 * Recomputes an account's plan from Stripe's current subscriptions. Every caller
 * reads fresh state under the account row lock, so duplicate or out-of-order
 * webhooks converge on the latest state. Returns null when no account owns the customer.
 */
export async function syncPlan(customerId: string): Promise<Plan | null> {
  return transaction(async (client) => {
    const account = await client.query("select 1 from accounts where stripe_customer_id = $1 for update", [customerId]);
    if (account.rowCount === 0) return null;
    const subscriptions = await stripe().subscriptions.list({ customer: customerId, limit: 100 });
    const plan = planForSubscriptions(subscriptions.data, new Date());
    await client.query("update accounts set plan = $2 where stripe_customer_id = $1", [customerId, plan]);
    return plan;
  });
}

export async function createCheckoutUrl(account: Account, plan: PaidPlan): Promise<string> {
  const [customerId, prices] = await Promise.all([
    customerFor(account),
    stripe().prices.list({ lookup_keys: [PLANS[plan].lookupKey], active: true, limit: 1 }),
  ]);
  const price = prices.data[0];
  if (!price) throw new Error(`No active Stripe price with lookup key ${PLANS[plan].lookupKey}`);

  const session = await stripe().checkout.sessions.create({
    mode: "subscription",
    customer: customerId,
    client_reference_id: account.id,
    line_items: [{ price: price.id, quantity: 1 }],
    automatic_tax: { enabled: true },
    billing_address_collection: "auto",
    customer_update: { address: "auto", name: "auto" },
    tax_id_collection: { enabled: true },
    success_url: `${env("APP_ORIGIN")}/settings/billing?sync=1`,
    cancel_url: `${env("APP_ORIGIN")}/settings/billing`,
  });
  if (!session.url) throw new Error("Stripe returned a Checkout Session without a URL");
  return session.url;
}

export async function createPortalUrl(customerId: string): Promise<string> {
  const session = await stripe().billingPortal.sessions.create({
    customer: customerId,
    configuration: env("STRIPE_PORTAL_CONFIGURATION_ID"),
    return_url: `${env("APP_ORIGIN")}/settings/billing?sync=1`,
  });
  return session.url;
}

async function customerFor(account: Account): Promise<string> {
  if (account.stripe_customer_id) return account.stripe_customer_id;

  // The idempotency key makes concurrent first checkouts share one customer.
  const customer = await stripe().customers.create(
    { metadata: { account_id: account.id } },
    { idempotencyKey: `customer-${account.id}` },
  );
  const { rows } = await db.query<{ stripe_customer_id: string }>(
    `update accounts set stripe_customer_id = coalesce(stripe_customer_id, $2)
     where id = $1 returning stripe_customer_id`,
    [account.id, customer.id],
  );
  return rows[0].stripe_customer_id;
}
