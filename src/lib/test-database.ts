import type { PoolClient } from "pg";
import { afterAll, beforeEach } from "vitest";

import { db } from "./db";
import { migrate } from "./migrate";

/** Rebuilds the schema in the database named by DATABASE_URL before each test. */
export function setupTestDatabase() {
  beforeEach(async () => {
    await db.query("drop table if exists projects, accounts, schema_migrations");
    await withClient(migrate);
  });
  afterAll(() => db.end());
}

export async function withClient<T>(work: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await db.connect();
  try {
    return await work(client);
  } finally {
    client.release();
  }
}
