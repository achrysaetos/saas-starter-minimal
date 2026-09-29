"use server";

import { redirect } from "next/navigation";

import { getAccount } from "@/lib/account";
import { createCheckoutUrl, createPortalUrl } from "@/lib/billing";
import { PAID_PLANS, type PaidPlan } from "@/lib/plans";

export async function checkoutAction(plan: PaidPlan): Promise<void> {
  if (!PAID_PLANS.includes(plan)) throw new Error("Unknown plan");
  const account = await getAccount();
  // Existing subscribers change plans in the portal so they never hold two subscriptions.
  const url =
    account.plan !== "free" && account.stripe_customer_id
      ? await createPortalUrl(account.stripe_customer_id)
      : await createCheckoutUrl(account, plan);
  redirect(url);
}

export async function portalAction(): Promise<void> {
  const account = await getAccount();
  if (!account.stripe_customer_id) redirect("/settings/billing");
  redirect(await createPortalUrl(account.stripe_customer_id));
}
