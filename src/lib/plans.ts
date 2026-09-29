export const PLANS = {
  free: { name: "Free", monthlyPrice: 0, projectLimit: 3, csvExport: false, lookupKey: null },
  pro: { name: "Pro", monthlyPrice: 19, projectLimit: 25, csvExport: false, lookupKey: "pro_monthly" },
  premium: { name: "Premium", monthlyPrice: 49, projectLimit: 100, csvExport: true, lookupKey: "premium_monthly" },
} as const;

export type Plan = keyof typeof PLANS;
export type PaidPlan = Exclude<Plan, "free">;

export const PAID_PLANS: PaidPlan[] = ["pro", "premium"];

const ENTITLED_STATUSES = new Set(["active", "trialing", "past_due"]);

type SubscriptionLike = {
  status: string;
  items: { data: { price: { lookup_key: string | null } }[] };
};

export function planForSubscriptions(subscriptions: SubscriptionLike[]): Plan {
  let plan: Plan = "free";
  for (const subscription of subscriptions) {
    if (!ENTITLED_STATUSES.has(subscription.status)) continue;
    for (const item of subscription.items.data) {
      if (item.price.lookup_key === PLANS.premium.lookupKey) return "premium";
      if (item.price.lookup_key === PLANS.pro.lookupKey) plan = "pro";
    }
  }
  return plan;
}
