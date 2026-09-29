import { expect, it } from "vitest";

import { deleteAccountData, findOrCreateAccount } from "./account";
import { db } from "./db";
import { createProject } from "./projects";
import { setupTestDatabase } from "./test-database";

setupTestDatabase();

it("creates one free account per user, even under concurrent first requests", async () => {
  const accounts = await Promise.all(Array.from({ length: 5 }, () => findOrCreateAccount("user_new")));

  expect(new Set(accounts.map((account) => account.id)).size).toBe(1);
  expect(accounts[0]).toMatchObject({ plan: "free", stripe_customer_id: null });
});

it("deletes the account and its projects, and tolerates repeats", async () => {
  const account = await findOrCreateAccount("user_leaving");
  await createProject(account.id, { name: "Doomed", description: null });

  await deleteAccountData("user_leaving");
  await deleteAccountData("user_leaving");

  const { rows } = await db.query("select (select count(*) from accounts)::int as accounts, (select count(*) from projects)::int as projects");
  expect(rows[0]).toEqual({ accounts: 0, projects: 0 });
});
