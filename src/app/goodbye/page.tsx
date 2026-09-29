import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Account deleted" };

export default function GoodbyePage() {
  return (
    <section>
      <h1 className="text-5xl font-black tracking-tight">Your account was deleted.</h1>
      <p className="mt-4 text-lg text-[var(--ink-muted)]">Your projects and sign-in have been removed.</p>
      <Link className="button mt-8" href="/">
        Return home
      </Link>
    </section>
  );
}
