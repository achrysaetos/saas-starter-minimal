# Northstar SaaS starter

A small SaaS reference app: Next.js 16, React 19, Clerk, Stripe Billing, and Postgres.
Users sign in, manage projects within a plan quota, upgrade through Stripe Checkout, and delete their account.

| Plan    | Monthly price | Projects | CSV export |
| ------- | ------------: | -------: | ---------- |
| Free    |            $0 |        3 | No         |
| Pro     |       $19 USD |       25 | No         |
| Premium |       $49 USD |      100 | Yes        |

Plans live in `src/lib/plans.ts`.

## How it works

- **Identity.** Clerk owns sign-in. `getAccount()` in `src/lib/account.ts` maps the Clerk user to an `accounts` row, creating it on first use. Every query is scoped by that account ID.
- **Quota.** `createProject` locks the account row, counts projects, and inserts in one transaction, so concurrent creates cannot exceed the limit.
- **Billing.** Stripe is the source of truth. `syncPlan` in `src/lib/billing.ts` reads the customer's subscriptions from Stripe and stores the resulting plan on the account. The Stripe webhook and the billing page both call it, so retried, duplicated, or out-of-order events converge on Stripe's current state. Active and trialing subscriptions grant their plan. A past-due subscription keeps its plan for seven days after its unpaid billing period starts, then drops to Free until the invoice is paid.
- **Plan changes.** New subscribers go through Checkout. Existing subscribers use the Customer Portal: upgrades are invoiced immediately, downgrades and cancellations apply at period end.
- **Account deletion.** Deleting an account requires strict Clerk reverification, then deletes the Stripe customer (cancelling its subscriptions), the account and its projects, and the Clerk user. A Clerk `user.deleted` webhook runs the same cleanup for users deleted from the Clerk dashboard.

## Local setup

Requirements: Node 22.22, pnpm 9.10, and Postgres 16 or newer.

1. Copy `.env.example` to `.env.local` and fill it in.
2. In Clerk, enable the sign-in methods you want and add a webhook for `user.deleted` pointing at `/api/webhooks/clerk`.
3. `pnpm install`, then `pnpm db:migrate`.
4. With a Stripe test key, enable Stripe Tax, set a default product tax code, and turn on "Limit customers to one subscription" in the Checkout settings. Then run `pnpm billing:setup` and copy the printed `STRIPE_PORTAL_CONFIGURATION_ID` into `.env.local`.
5. Forward Stripe events with `stripe listen --forward-to localhost:3000/api/webhooks/stripe --events checkout.session.completed,customer.subscription.created,customer.subscription.updated,customer.subscription.deleted`.
6. `pnpm dev` and open http://localhost:3000.

In production, create a Stripe webhook endpoint for the same four events at `<APP_ORIGIN>/api/webhooks/stripe`.

## Commands

| Command              | Purpose                                                   |
| -------------------- | --------------------------------------------------------- |
| `pnpm dev`           | Start the app locally                                     |
| `pnpm check`         | Lint, typecheck, test, and build                          |
| `pnpm test`          | Run tests; they reset the database in `TEST_DATABASE_URL` |
| `pnpm db:migrate`    | Apply pending `db/migrations/*.sql` files in name order    |
| `pnpm billing:setup` | Create or update the Stripe prices and Customer Portal    |

`TEST_DATABASE_URL` must point at a disposable database.

To change the schema, add the next numbered file to `db/migrations`, such as `0002_add_column.sql`. Each file runs once, in its own transaction. Never edit a file that has already run.
