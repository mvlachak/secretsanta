import { drizzle } from "drizzle-orm/sqlite-proxy";
import { callDatabase, type DatabaseResult } from "./proxy";
import * as schema from "./schema";

// db.transaction() does not work here: each statement is its own request.
// Use db.batch(), which the database applies as all-or-nothing.
export const db = drizzle(
  async (sql, params, method) => {
    const result = await callDatabase<DatabaseResult>("/query", { sql, params, method });
    return method === "get" ? { ...result, rows: result.rows[0] } : result;
  },
  async (queries) => {
    const { results } = await callDatabase<{ results: DatabaseResult[] }>("/batch", {
      queries: queries.map(({ sql, params }) => ({ sql, params })),
    });
    return results;
  },
  { schema },
);

/** Rows affected by a statement that ran through db.run() or db.batch(). */
export const changes = (result: unknown) => (result as { changes?: number }).changes ?? 0;
