import pg from "pg";

import { migrate } from "../src/lib/migrate.ts";

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
try {
  const applied = await migrate(client);
  console.log(applied.length > 0 ? `Applied ${applied.join(", ")}.` : "Schema is up to date.");
} finally {
  await client.end();
}
