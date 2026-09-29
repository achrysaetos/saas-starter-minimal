"use client";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section>
      <h1 className="text-4xl font-black">Something went wrong.</h1>
      <p className="mt-4 text-[var(--ink-muted)]">Nothing was changed. Reference: {error.digest ?? "unavailable"}.</p>
      <button className="button mt-8" onClick={reset} type="button">
        Try again
      </button>
    </section>
  );
}
