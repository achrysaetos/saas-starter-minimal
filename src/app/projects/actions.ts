"use server";

import { revalidatePath } from "next/cache";

import { getAccount } from "@/lib/account";
import { createProject, deleteProject, parseProjectInput, updateProject } from "@/lib/projects";

export type FormState = { error?: string; message?: string };

export async function createProjectAction(_state: FormState, formData: FormData): Promise<FormState> {
  const account = await getAccount();
  const input = parseProjectInput(formData);
  if ("error" in input) return input;

  if (!(await createProject(account.id, input))) {
    return { error: "You've reached your plan's project limit. Delete a project or upgrade to add more." };
  }
  revalidatePath("/projects");
  return { message: "Project created." };
}

export async function updateProjectAction(
  projectId: string,
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const account = await getAccount();
  const input = parseProjectInput(formData);
  if ("error" in input) return input;

  if (!(await updateProject(account.id, projectId, input))) return { error: "That project no longer exists." };
  revalidatePath("/projects");
  return { message: "Project saved." };
}

export async function deleteProjectAction(projectId: string): Promise<void> {
  const account = await getAccount();
  await deleteProject(account.id, projectId);
  revalidatePath("/projects");
}
