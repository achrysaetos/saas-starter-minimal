import { readdirSync, readFileSync } from "node:fs";
import type { ClientBase } from "pg";

const MIGRATIONS = new URL("../../db/migrations/", import.meta.url);

/** Applies pending db/migrations/*.sql files in name order, each in its own transaction. Returns the applied names. */
export async function migrate(client: ClientBase): Promise<string[]> {
  await client.query("select pg_advisory_lock(hashtext('schema_migrations'))");
  try {
    await client.query(
      "create table if not exists schema_migrations (name text primary key, applied_at timestamptz not null default now())",
    );
    const { rows } = await client.query<{ name: string }>("select name from schema_migrations");
    const applied = new Set(rows.map((row) => row.name));
    const pending = readdirSync(MIGRATIONS)
      .filter((name) => name.endsWith(".sql") && !applied.has(name))
      .sort();

    for (const name of pending) {
      await client.query("begin");
      try {
        await client.query(readFileSync(new URL(name, MIGRATIONS), "utf8"));
        await client.query("insert into schema_migrations (name) values ($1)", [name]);
        await client.query("commit");
      } catch (error) {
        await client.query("rollback");
        throw error;
      }
    }
    return pending;
  } finally {
    await client.query("select pg_advisory_unlock(hashtext('schema_migrations'))");
  }
}
