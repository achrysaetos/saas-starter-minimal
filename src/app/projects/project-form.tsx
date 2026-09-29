"use client";

import { useActionState } from "react";

import type { FormState } from "./actions";

export function ProjectForm({
  action,
  project,
}: {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  project?: { name: string; description: string | null };
}) {
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <form action={formAction} className="space-y-4">
      <label className="block font-bold">
        Name
        <input className="field" defaultValue={project?.name} maxLength={100} name="name" required />
      </label>
      <label className="block font-bold">
        Description <span className="font-normal">(optional)</span>
        <textarea
          className="field"
          defaultValue={project?.description ?? ""}
          maxLength={2000}
          name="description"
          rows={3}
        />
      </label>
      <button className="button" disabled={pending} type="submit">
        {pending ? "Saving…" : project ? "Save changes" : "Create project"}
      </button>
      {state.error ? (
        <p className="font-semibold text-[var(--danger)]" role="alert">
          {state.error}
        </p>
      ) : state.message ? (
        <p className="font-semibold text-[var(--accent)]" role="status">
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
