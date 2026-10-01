import { beforeEach, expect, it, vi } from "vitest";

import BillingPage from "./page";

const { syncPlan } = vi.hoisted(() => ({ syncPlan: vi.fn() }));
vi.mock("@/lib/billing", () => ({ syncPlan }));
vi.mock("@/lib/account", () => ({
  getAccount: async () => ({ id: "account", stripe_customer_id: "cus_1", plan: "pro" }),
}));
vi.mock("./actions", () => ({ checkoutAction: vi.fn(), portalAction: vi.fn() }));

const render = (searchParams: { sync?: string }) => BillingPage({ searchParams: Promise.resolve(searchParams) });
const shownPlan = (page: Awaited<ReturnType<typeof render>>) => JSON.stringify(page).match(/"(Free|Pro|Premium)"/)?.[1];

beforeEach(() => {
  syncPlan.mockReset();
});

it("renders the stored plan without calling Stripe", async () => {
  expect(shownPlan(await render({}))).toBe("Pro");
  expect(syncPlan).not.toHaveBeenCalled();
});

it("syncs from Stripe after a Checkout or portal return", async () => {
  syncPlan.mockResolvedValue("premium");
  expect(shownPlan(await render({ sync: "1" }))).toBe("Premium");
  expect(syncPlan).toHaveBeenCalledWith("cus_1");
});

it("falls back to the stored plan when Stripe is unavailable", async () => {
  syncPlan.mockRejectedValue(new Error("timeout"));
  vi.spyOn(console, "error").mockImplementation(() => {});
  expect(shownPlan(await render({ sync: "1" }))).toBe("Pro");
});
