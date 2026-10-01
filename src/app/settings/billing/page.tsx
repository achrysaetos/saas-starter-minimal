import type { Metadata } from "next";

import { type Account, getAccount } from "@/lib/account";
import { syncPlan } from "@/lib/billing";
import { PAID_PLANS, type Plan, PLANS } from "@/lib/plans";

import { checkoutAction, portalAction } from "./actions";

export const metadata: Metadata = { title: "Billing" };

export default async function BillingPage({ searchParams }: { searchParams: Promise<{ sync?: string }> }) {
  const account = await getAccount();
  const plan = (await searchParams).sync ? await refreshedPlan(account) : account.plan;

  return (
    <div className="max-w-2xl">
      <h1 className="text-4xl font-black tracking-tight">Billing</h1>
      <dl className="card mt-8 grid gap-4 sm:grid-cols-3">
        <div>
          <dt className="text-sm font-bold text-[var(--ink-muted)]">Plan</dt>
          <dd className="text-2xl font-black">{PLANS[plan].name}</dd>
        </div>
        <div>
          <dt className="text-sm font-bold text-[var(--ink-muted)]">Project limit</dt>
          <dd className="text-2xl font-black">{PLANS[plan].projectLimit}</dd>
        </div>
        <div>
          <dt className="text-sm font-bold text-[var(--ink-muted)]">CSV export</dt>
          <dd className="text-2xl font-black">{PLANS[plan].csvExport ? "Included" : "No"}</dd>
        </div>
      </dl>

      <div className="mt-8 flex flex-wrap gap-3">
        {plan === "free"
          ? PAID_PLANS.map((paidPlan) => (
              <form action={checkoutAction.bind(null, paidPlan)} key={paidPlan}>
                <button className="button" type="submit">
                  Upgrade to {PLANS[paidPlan].name} (${PLANS[paidPlan].monthlyPrice}/month)
                </button>
              </form>
            ))
          : null}
        {account.stripe_customer_id ? (
          <form action={portalAction}>
            <button className="button-secondary" type="submit">
              Manage plan and payment
            </button>
          </form>
        ) : null}
      </div>
    </div>
  );
}

/** Checkout and the portal return here before their webhooks may have landed. */
async function refreshedPlan(account: Account): Promise<Plan> {
  if (!account.stripe_customer_id) return account.plan;
  try {
    return (await syncPlan(account.stripe_customer_id)) ?? account.plan;
  } catch (error) {
    console.error("billing page sync failed", error);
    return account.plan;
  }
}
