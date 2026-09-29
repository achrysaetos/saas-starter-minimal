import Link from "next/link";
import type { ReactNode } from "react";

export default function SettingsLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid gap-10 md:grid-cols-[10rem_1fr]">
      <nav aria-label="Settings" className="flex gap-4 font-bold md:flex-col">
        <Link href="/settings/billing">Billing</Link>
        <Link href="/settings/account">Account</Link>
      </nav>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
