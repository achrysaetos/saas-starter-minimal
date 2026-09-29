"use client";

import { useReverification } from "@clerk/nextjs";
import { useState } from "react";

import { deleteAccountAction } from "./actions";

export function DeleteAccountForm() {
  const deleteAccount = useReverification(deleteAccountAction);
  const [confirmation, setConfirmation] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(false);
    try {
      const result = await deleteAccount();
      if (result?.deleted) return window.location.replace("/goodbye");
    } catch {
      setError(true);
    }
    setPending(false);
  }

  return (
    <form className="card mt-8 border-[var(--danger)]" onSubmit={submit}>
      <h2 className="text-2xl font-black">Delete your account</h2>
      <p className="mt-2 text-[var(--ink-muted)]">
        This permanently deletes your projects and sign-in, and cancels any subscription immediately without a
        refund.
      </p>
      <label className="mt-4 block font-bold">
        Type DELETE to confirm
        <input
          autoComplete="off"
          className="field"
          onChange={(event) => setConfirmation(event.target.value)}
          value={confirmation}
        />
      </label>
      <button className="button-danger mt-4" disabled={confirmation !== "DELETE" || pending} type="submit">
        {pending ? "Deleting…" : "Delete account"}
      </button>
      {error ? (
        <p className="mt-3 font-semibold text-[var(--danger)]" role="alert">
          Account deletion did not finish. Try again.
        </p>
      ) : null}
    </form>
  );
}
