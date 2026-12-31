import "server-only";

import { mkdirSync, readFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { connection } from "next/server";
import { Pool, type PoolClient } from "pg";
import {
  ensureMarketplaceContent,
  seedDatabase,
  type SqlClient,
} from "@/lib/seed";

type QueryResult<T> = { rows: T[]; rowCount: number | null };

const SCHEMA_LOCK_ID = 87236401;

const globalForDb = globalThis as unknown as {
  marketlaneDb?: Promise<SqlClient>;
  marketlaneDbQueue?: Promise<unknown>;
  marketlanePool?: Pool;
};

function enqueue<T>(fn: () => Promise<T>): Promise<T> {
  const previous = globalForDb.marketlaneDbQueue ?? Promise.resolve();
  const run = previous.then(fn, fn);
  globalForDb.marketlaneDbQueue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

function cleanEnv(value?: string) {
  if (!value) return "";
  let next = value.trim();
  if (
    (next.startsWith('"') && next.endsWith('"')) ||
    (next.startsWith("'") && next.endsWith("'"))
  ) {
    next = next.slice(1, -1).trim();
  }
  return next;
}

function normalizeConnectionString(connectionString: string) {
  try {
    const parsed = new URL(connectionString);
    parsed.searchParams.delete("sslmode");
    parsed.searchParams.delete("pgbouncer");
    return parsed.toString();
  } catch {
    return connectionString;
  }
}

export function getDatabaseUrl() {
  const candidates = [
    process.env.DIRECT_URL,
    process.env.POSTGRES_URL_NON_POOLING,
    process.env.DATABASE_URL,
    process.env.POSTGRES_URL,
    process.env.POSTGRES_PRISMA_URL,
  ];

  for (const candidate of candidates) {
    const cleaned = cleanEnv(candidate);
    if (cleaned) {
      return normalizeConnectionString(cleaned);
    }
  }

  const host = cleanEnv(process.env.POSTGRES_HOST);
  const password = cleanEnv(process.env.POSTGRES_PASSWORD);
  if (host && password) {
    const user = cleanEnv(process.env.POSTGRES_USER) || "postgres";
    const database = cleanEnv(process.env.POSTGRES_DATABASE) || "postgres";
    return `postgresql://${encodeURIComponent(user)}:${encodeURIComponent(password)}@${host}:5432/${database}`;
  }

  return "";
}

function readSchema() {
  return readFileSync(path.join(process.cwd(), "db", "schema.sql"), "utf8");
}

function pgliteDataDir() {
  if (process.env.VERCEL) {
    return path.join(os.tmpdir(), "marketlane-pglite");
  }
  return path.join(process.cwd(), "data", "pglite");
}

function sslFor(connectionString: string) {
  if (
    connectionString.includes("localhost") ||
    connectionString.includes("127.0.0.1") ||
    connectionString.includes("sslmode=disable")
  ) {
    return undefined;
  }
  return { rejectUnauthorized: false };
}

function wrapPg(client: Pool | PoolClient): SqlClient {
  return {
    async query<T>(text: string, params: unknown[] = []) {
      const result = await client.query(text, params);
      return { rows: result.rows as T[] };
    },
  };
}

async function prepareDatabase(db: SqlClient, execSchema: () => Promise<void>) {
  await execSchema();

  const count = await db.query<{ count: number }>(
    "SELECT COUNT(*)::int AS count FROM products",
  );
  if ((count.rows[0]?.count ?? 0) === 0) {
    await seedDatabase(db);
  }
  await ensureMarketplaceContent(db);
}

async function openPglite() {
  const dataDir = pgliteDataDir();
  mkdirSync(dataDir, { recursive: true });

  const { PGlite } = await import("@electric-sql/pglite");
  const db = new PGlite(dataDir);
  await db.waitReady;

  const client: SqlClient = {
    async query<T>(text: string, params: unknown[] = []) {
      const result = await db.query<T>(text, params);
      return { rows: result.rows };
    },
  };

  await prepareDatabase(client, async () => {
    await db.exec(readSchema());
  });

  return client;
}

async function openPostgres(connectionString: string) {
  const pool =
    globalForDb.marketlanePool ??
    new Pool({
      connectionString,
      ssl: sslFor(connectionString),
      max: process.env.VERCEL ? 1 : 10,
      idleTimeoutMillis: 10_000,
      connectionTimeoutMillis: 10_000,
    });
  globalForDb.marketlanePool = pool;

  const client = await pool.connect();
  try {
    await client.query("SELECT pg_advisory_lock($1)", [SCHEMA_LOCK_ID]);
    const sql = wrapPg(client);
    await prepareDatabase(sql, async () => {
      await client.query(readSchema());
    });
  } finally {
    try {
      await client.query("SELECT pg_advisory_unlock($1)", [SCHEMA_LOCK_ID]);
    } catch {
      // Connection may already be closed after a failed setup.
    }
    client.release();
  }

  return wrapPg(pool);
}

async function openDatabase() {
  const connectionString = getDatabaseUrl();
  if (connectionString) {
    return openPostgres(connectionString);
  }

  if (process.env.VERCEL) {
    throw new Error(
      "Hosted Postgres is required on Vercel. Add DIRECT_URL with the Supabase session pooler URI on port 5432, then redeploy.",
    );
  }

  return openPglite();
}

export async function getDb() {
  await connection();
  if (!globalForDb.marketlaneDb) {
    globalForDb.marketlaneDb = openDatabase().catch((error) => {
      globalForDb.marketlaneDb = undefined;
      throw error;
    });
  }
  return globalForDb.marketlaneDb;
}

export async function query<T extends Record<string, unknown>>(
  text: string,
  params: unknown[] = [],
): Promise<QueryResult<T>> {
  return enqueue(async () => {
    const db = await getDb();
    const result = await db.query<T>(text, params);
    return { rows: result.rows, rowCount: result.rows.length };
  });
}

export async function withTransaction<T>(
  fn: (tx: {
    query: <R extends Record<string, unknown>>(
      text: string,
      params?: unknown[],
    ) => Promise<QueryResult<R>>;
  }) => Promise<T>,
) {
  return enqueue(async () => {
    await connection();
    const connectionString = getDatabaseUrl();
    if (connectionString) {
      await getDb();
      const pool = globalForDb.marketlanePool;
      if (!pool) {
        throw new Error("Postgres pool is not ready.");
      }

      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        const result = await fn({
          async query<R extends Record<string, unknown>>(
            text: string,
            params: unknown[] = [],
          ) {
            const queryResult = await client.query(text, params);
            return {
              rows: queryResult.rows as R[],
              rowCount: queryResult.rowCount,
            };
          },
        });
        await client.query("COMMIT");
        return result;
      } catch (error) {
        await client.query("ROLLBACK");
        throw error;
      } finally {
        client.release();
      }
    }

    const db = await getDb();
    await db.query("BEGIN");
    try {
      const result = await fn({
        async query<R extends Record<string, unknown>>(
          text: string,
          params: unknown[] = [],
        ) {
          const queryResult = await db.query<R>(text, params);
          return { rows: queryResult.rows, rowCount: queryResult.rows.length };
        },
      });
      await db.query("COMMIT");
      return result;
    } catch (error) {
      await db.query("ROLLBACK");
      throw error;
    }
  });
}
