import { db, transaction } from "./db";
import { type Plan, PLANS } from "./plans";

export type Project = {
  id: string;
  name: string;
  description: string | null;
  created_at: Date;
  updated_at: Date;
};

export type ProjectInput = { name: string; description: string | null };

export function parseProjectInput(formData: FormData): ProjectInput | { error: string } {
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  if (!name) return { error: "Enter a project name." };
  if (name.length > 100) return { error: "Name must be 100 characters or fewer." };
  if (description.length > 2000) return { error: "Description must be 2,000 characters or fewer." };
  return { name, description: description || null };
}

export async function listProjects(accountId: string): Promise<Project[]> {
  const { rows } = await db.query<Project>(
    `select id, name, description, created_at, updated_at from projects
     where account_id = $1 order by created_at desc, id desc`,
    [accountId],
  );
  return rows;
}

/** Returns false when the account's plan limit is reached. The account row lock serializes concurrent creates. */
export async function createProject(accountId: string, input: ProjectInput): Promise<boolean> {
  return transaction(async (client) => {
    const account = await client.query<{ plan: Plan }>("select plan from accounts where id = $1 for update", [
      accountId,
    ]);
    const count = await client.query<{ count: number }>(
      "select count(*)::int as count from projects where account_id = $1",
      [accountId],
    );
    if (count.rows[0].count >= PLANS[account.rows[0].plan].projectLimit) return false;

    await client.query("insert into projects (account_id, name, description) values ($1, $2, $3)", [
      accountId,
      input.name,
      input.description,
    ]);
    return true;
  });
}

export async function updateProject(accountId: string, projectId: string, input: ProjectInput): Promise<boolean> {
  const { rowCount } = await db.query(
    `update projects set name = $3, description = $4, updated_at = now()
     where id = $2 and account_id = $1`,
    [accountId, projectId, input.name, input.description],
  );
  return rowCount === 1;
}

export async function deleteProject(accountId: string, projectId: string): Promise<void> {
  await db.query("delete from projects where id = $2 and account_id = $1", [accountId, projectId]);
}
