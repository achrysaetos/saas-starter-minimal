import { beforeEach, expect, it, vi } from "vitest";

import { findOrCreateAccount } from "./account";
import { syncPlan } from "./billing";
import { db } from "./db";
import { setupTestDatabase } from "./test-database";

const { listSubscriptions } = vi.hoisted(() => ({ listSubscriptions: vi.fn() }));
vi.mock("./stripe", () => ({ stripe: () => ({ subscriptions: { list: listSubscriptions } }) }));

setupTestDatabase();
beforeEach(() => {
  listSubscriptions.mockReset();
});

const now = Math.floor(Date.now() / 1000);
const premium = { status: "active", items: { data: [{ price: { lookup_key: "premium_monthly" }, current_period_start: now }] } };

it("stores the plan Stripe reports for a linked customer", async () => {
  const account = await findOrCreateAccount("user_paying");
  await db.query("update accounts set stripe_customer_id = 'cus_paying' where id = $1", [account.id]);
  listSubscriptions.mockResolvedValue({ data: [premium] });

  expect(await syncPlan("cus_paying")).toBe("premium");
  expect((await findOrCreateAccount("user_paying")).plan).toBe("premium");
});

it("skips Stripe for a customer with no local account", async () => {
  expect(await syncPlan("cus_deleted")).toBeNull();
  expect(listSubscriptions).not.toHaveBeenCalled();
});
