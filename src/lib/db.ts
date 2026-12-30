import "server-only";

import { mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { ensureMarketplaceContent, seedDatabase } from "@/lib/seed";

type QueryResult<T> = { rows: T[]; rowCount: number | null };

const globalForDb = globalThis as unknown as {
  marketlaneDb?: Promise<PGlite>;
  marketlaneDbQueue?: Promise<unknown>;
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

async function openDatabase() {
  const dataDir = path.join(process.cwd(), "data", "pglite");
  mkdirSync(dataDir, { recursive: true });

  const db = new PGlite(dataDir);
  await db.waitReady;

  const schema = readFileSync(path.join(process.cwd(), "db", "schema.sql"), "utf8");
  await db.exec(schema);

  const count = await db.query<{ count: number }>(
    "SELECT COUNT(*)::int AS count FROM products",
  );
  if ((count.rows[0]?.count ?? 0) === 0) {
    await seedDatabase(db);
  }
  await ensureMarketplaceContent(db);

  return db;
}

export async function getDb() {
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
    const db = await getDb();
    return db.transaction(async (tx) => {
      return fn({
        async query<R extends Record<string, unknown>>(
          text: string,
          params: unknown[] = [],
        ) {
          const result = await tx.query<R>(text, params);
          return { rows: result.rows, rowCount: result.rows.length };
        },
      });
    });
  });
}
