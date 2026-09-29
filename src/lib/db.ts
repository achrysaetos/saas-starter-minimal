import pg from "pg";

const globalForDb = globalThis as typeof globalThis & { pool?: pg.Pool };

export const db = globalForDb.pool ?? createPool();

if (process.env.NODE_ENV !== "production") globalForDb.pool = db;

function createPool() {
  const pool = new pg.Pool({
    connectionString: process.env.DATABASE_URL,
    max: 5,
    idleTimeoutMillis: 5_000,
    connectionTimeoutMillis: 5_000,
  });
  // An idle client losing its connection must not crash the process.
  pool.on("error", (error) => console.error("postgres pool error", error));
  return pool;
}

export async function transaction<T>(work: (client: pg.PoolClient) => Promise<T>): Promise<T> {
  const client = await db.connect();
  try {
    await client.query("begin");
    const result = await work(client);
    await client.query("commit");
    return result;
  } catch (error) {
    await client.query("rollback");
    throw error;
  } finally {
    client.release();
  }
}
