import type { Metadata } from "next";
import Link from "next/link";

import { type Plan, PLANS } from "@/lib/plans";

export const metadata: Metadata = { title: "Pricing" };

export default function PricingPage() {
  return (
    <section>
      <h1 className="text-5xl font-black tracking-tight">Pricing</h1>
      <p className="mt-4 max-w-2xl text-lg text-[var(--ink-muted)]">
        Upgrades apply immediately. Downgrades and cancellations take effect at the end of the billing period. Prices
        are monthly in USD, plus applicable tax.
      </p>
      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {(Object.keys(PLANS) as Plan[]).map((key) => {
          const plan = PLANS[key];
          return (
            <article className="card flex flex-col" key={key}>
              <h2 className="text-2xl font-black">{plan.name}</h2>
              <p className="mt-4 text-4xl font-black">
                ${plan.monthlyPrice}
                <span className="text-sm font-medium text-[var(--ink-muted)]"> / month</span>
              </p>
              <ul className="mt-6 mb-8 space-y-2 font-semibold">
                <li>{plan.projectLimit} projects</li>
                <li>{plan.csvExport ? "CSV export" : "No CSV export"}</li>
              </ul>
              <Link className="button mt-auto" href={key === "free" ? "/projects" : "/settings/billing"}>
                {key === "free" ? "Start free" : `Choose ${plan.name}`}
              </Link>
            </article>
          );
        })}
      </div>
    </section>
  );
}
