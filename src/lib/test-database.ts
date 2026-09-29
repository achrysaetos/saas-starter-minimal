import { readFileSync } from "node:fs";
import { afterAll, beforeEach } from "vitest";

import { db } from "./db";

/** Resets the schema in the database named by DATABASE_URL before each test. */
export function setupTestDatabase() {
  beforeEach(async () => {
    await db.query("drop table if exists projects, accounts");
    await db.query(readFileSync(new URL("../../db/schema.sql", import.meta.url), "utf8"));
  });
  afterAll(() => db.end());
}
