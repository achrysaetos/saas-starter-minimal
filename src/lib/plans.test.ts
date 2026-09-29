import { describe, expect, it } from "vitest";

import { planForSubscriptions } from "./plans";

const subscription = (status: string, lookupKey: string | null) => ({
  status,
  items: { data: [{ price: { lookup_key: lookupKey } }] },
});

describe("planForSubscriptions", () => {
  it("is free without an entitled subscription", () => {
    expect(planForSubscriptions([])).toBe("free");
    expect(planForSubscriptions([subscription("incomplete", "pro_monthly")])).toBe("free");
    expect(planForSubscriptions([subscription("canceled", "premium_monthly")])).toBe("free");
    expect(planForSubscriptions([subscription("unpaid", "premium_monthly")])).toBe("free");
    expect(planForSubscriptions([subscription("active", "unknown_price")])).toBe("free");
  });

  it("grants the subscribed plan while active, trialing, or past due", () => {
    expect(planForSubscriptions([subscription("active", "pro_monthly")])).toBe("pro");
    expect(planForSubscriptions([subscription("trialing", "premium_monthly")])).toBe("premium");
    expect(planForSubscriptions([subscription("past_due", "pro_monthly")])).toBe("pro");
  });

  it("grants the highest plan across subscriptions", () => {
    expect(
      planForSubscriptions([subscription("active", "premium_monthly"), subscription("active", "pro_monthly")]),
    ).toBe("premium");
    expect(
      planForSubscriptions([subscription("canceled", "premium_monthly"), subscription("active", "pro_monthly")]),
    ).toBe("pro");
  });
});
