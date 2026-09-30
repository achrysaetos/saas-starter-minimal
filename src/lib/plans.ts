export const PLANS = {
  free: { name: "Free", monthlyPrice: 0, projectLimit: 3, csvExport: false, lookupKey: null },
  pro: { name: "Pro", monthlyPrice: 19, projectLimit: 25, csvExport: false, lookupKey: "pro_monthly" },
  premium: { name: "Premium", monthlyPrice: 49, projectLimit: 100, csvExport: true, lookupKey: "premium_monthly" },
} as const;

export type Plan = keyof typeof PLANS;
export type PaidPlan = Exclude<Plan, "free">;

export const PAID_PLANS: PaidPlan[] = ["pro", "premium"];

const ENTITLED_STATUSES = new Set(["active", "trialing", "past_due"]);
const PAST_DUE_GRACE_MS = 7 * 24 * 60 * 60 * 1000;

type SubscriptionLike = {
  status: string;
  items: { data: { price: { lookup_key: string | null }; current_period_start: number }[] };
};

export function planForSubscriptions(subscriptions: SubscriptionLike[], now: Date): Plan {
  let plan: Plan = "free";
  for (const subscription of subscriptions) {
    if (!ENTITLED_STATUSES.has(subscription.status)) continue;
    for (const item of subscription.items.data) {
      // A renewal starts the new period before its invoice is paid, so past-due access is capped from that start.
      if (subscription.status === "past_due" && now.getTime() >= item.current_period_start * 1000 + PAST_DUE_GRACE_MS) {
        continue;
      }
      if (item.price.lookup_key === PLANS.premium.lookupKey) return "premium";
      if (item.price.lookup_key === PLANS.pro.lookupKey) plan = "pro";
    }
  }
  return plan;
}
