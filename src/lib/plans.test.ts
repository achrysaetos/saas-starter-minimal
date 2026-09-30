import { describe, expect, it } from "vitest";

import { planForSubscriptions } from "./plans";

const now = new Date("2026-03-10T00:00:00Z");
const daysAgo = (days: number) => Math.floor(now.getTime() / 1000) - days * 24 * 60 * 60;

const subscription = (status: string, lookupKey: string | null, periodStartedDaysAgo = 1) => ({
  status,
  items: { data: [{ price: { lookup_key: lookupKey }, current_period_start: daysAgo(periodStartedDaysAgo) }] },
});

describe("planForSubscriptions", () => {
  it("is free without an entitled subscription", () => {
    expect(planForSubscriptions([], now)).toBe("free");
    expect(planForSubscriptions([subscription("incomplete", "pro_monthly")], now)).toBe("free");
    expect(planForSubscriptions([subscription("canceled", "premium_monthly")], now)).toBe("free");
    expect(planForSubscriptions([subscription("unpaid", "premium_monthly")], now)).toBe("free");
    expect(planForSubscriptions([subscription("active", "unknown_price")], now)).toBe("free");
  });

  it("grants the subscribed plan while active or trialing", () => {
    expect(planForSubscriptions([subscription("active", "pro_monthly", 40)], now)).toBe("pro");
    expect(planForSubscriptions([subscription("trialing", "premium_monthly", 40)], now)).toBe("premium");
  });

  it("grants a past-due plan only for seven days after the unpaid period starts", () => {
    expect(planForSubscriptions([subscription("past_due", "pro_monthly", 6)], now)).toBe("pro");
    expect(planForSubscriptions([subscription("past_due", "pro_monthly", 8)], now)).toBe("free");
  });

  it("grants the highest plan across subscriptions", () => {
    expect(
      planForSubscriptions([subscription("active", "premium_monthly"), subscription("active", "pro_monthly")], now),
    ).toBe("premium");
    expect(
      planForSubscriptions([subscription("canceled", "premium_monthly"), subscription("active", "pro_monthly")], now),
    ).toBe("pro");
    expect(
      planForSubscriptions([subscription("past_due", "premium_monthly", 30), subscription("active", "pro_monthly")], now),
    ).toBe("pro");
  });
});
