import { expect, it } from "vitest";

import { db } from "./db";
import { migrate } from "./migrate";
import { setupTestDatabase, withClient } from "./test-database";

setupTestDatabase();

it("applies each migration once", async () => {
  expect(await withClient(migrate)).toEqual([]);
});

it("adopts a database created before migrations were tracked", async () => {
  await db.query("insert into accounts (clerk_user_id) values ('user_existing')");
  await db.query("drop table schema_migrations");

  expect(await withClient(migrate)).toEqual(["0001_initial.sql"]);
  const { rows } = await db.query("select clerk_user_id from accounts");
  expect(rows).toEqual([{ clerk_user_id: "user_existing" }]);
});
