import type { Metadata } from "next";

import { DeleteAccountForm } from "./delete-account-form";

export const metadata: Metadata = { title: "Account" };

export default function AccountPage() {
  return (
    <div className="max-w-2xl">
      <h1 className="text-4xl font-black tracking-tight">Account</h1>
      <p className="mt-4 text-[var(--ink-muted)]">
        Use the profile menu in the header to manage your email, password, and connected accounts.
      </p>
      <DeleteAccountForm />
    </div>
  );
}
