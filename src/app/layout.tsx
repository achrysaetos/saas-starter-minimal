import { ClerkProvider, Show, UserButton } from "@clerk/nextjs";
import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Northstar", template: "%s · Northstar" },
  description: "A minimal SaaS starter with projects, billing, and account management.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <ClerkProvider
      dynamic
      signInUrl="/sign-in"
      signUpUrl="/sign-up"
      signInFallbackRedirectUrl="/projects"
      signUpFallbackRedirectUrl="/projects"
    >
      <html lang="en">
        <body>
          <header className="border-b border-[var(--line)]">
            <nav className="mx-auto flex min-h-16 max-w-5xl items-center justify-between gap-4 px-5">
              <Link className="text-lg font-black no-underline" href="/">
                Northstar
              </Link>
              <div className="flex items-center gap-4 font-semibold">
                <Link className="no-underline" href="/pricing">
                  Pricing
                </Link>
                <Show when="signed-out">
                  <Link className="no-underline" href="/sign-in">
                    Sign in
                  </Link>
                </Show>
                <Show when="signed-in">
                  <Link className="no-underline" href="/projects">
                    Projects
                  </Link>
                  <Link className="no-underline" href="/settings/billing">
                    Settings
                  </Link>
                  <UserButton />
                </Show>
              </div>
            </nav>
          </header>
          <main className="mx-auto max-w-5xl px-5 py-14">{children}</main>
        </body>
      </html>
    </ClerkProvider>
  );
}
