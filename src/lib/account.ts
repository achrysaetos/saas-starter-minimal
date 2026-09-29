import { auth } from "@clerk/nextjs/server";
import { cache } from "react";

import { db } from "./db";
import type { Plan } from "./plans";
import { isMissingResource, stripe } from "./stripe";

export type Account = {
  id: string;
  stripe_customer_id: string | null;
  plan: Plan;
};

/** The signed-in user's account, created on first use. Redirects to sign-in when signed out. */
export const getAccount = cache(async (): Promise<Account> => {
  const { userId } = await auth.protect();
  return findOrCreateAccount(userId);
});

export async function findOrCreateAccount(clerkUserId: string): Promise<Account> {
  const select = "select id, stripe_customer_id, plan from accounts where clerk_user_id = $1";
  const existing = await db.query<Account>(select, [clerkUserId]);
  if (existing.rows[0]) return existing.rows[0];

  const inserted = await db.query<Account>(
    `insert into accounts (clerk_user_id) values ($1)
     on conflict (clerk_user_id) do nothing
     returning id, stripe_customer_id, plan`,
    [clerkUserId],
  );
  return inserted.rows[0] ?? (await db.query<Account>(select, [clerkUserId])).rows[0];
}

/** Deletes the Stripe customer (cancelling its subscriptions) and the account with its projects. Safe to retry. */
export async function deleteAccountData(clerkUserId: string): Promise<void> {
  const { rows } = await db.query<{ stripe_customer_id: string | null }>(
    "select stripe_customer_id from accounts where clerk_user_id = $1",
    [clerkUserId],
  );
  const customerId = rows[0]?.stripe_customer_id;
  if (customerId) {
    try {
      await stripe().customers.del(customerId);
    } catch (error) {
      if (!isMissingResource(error)) throw error;
    }
  }
  await db.query("delete from accounts where clerk_user_id = $1", [clerkUserId]);
}
