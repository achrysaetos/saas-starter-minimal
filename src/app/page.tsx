import Link from "next/link";

export default function HomePage() {
  return (
    <section className="max-w-3xl py-10">
      <h1 className="text-5xl font-black tracking-tight sm:text-6xl">
        Start with the parts that are hardest to retrofit.
      </h1>
      <p className="mt-6 text-lg text-[var(--ink-muted)]">
        Authentication, per-account data, subscriptions, quotas, and account deletion, wired into one small
        Next.js application. Bring the product idea.
      </p>
      <div className="mt-8 flex gap-3">
        <Link className="button" href="/sign-up">
          Create a free account
        </Link>
        <Link className="button-secondary" href="/pricing">
          Compare plans
        </Link>
      </div>
    </section>
  );
}
