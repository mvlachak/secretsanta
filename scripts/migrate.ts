// Applies pending files in ./drizzle, all in one all-or-nothing batch.
// Runs before every build, so each deployment updates its own database.
import { drizzle } from "drizzle-orm/sqlite-proxy";
import { migrate } from "drizzle-orm/sqlite-proxy/migrator";
import { callDatabase, type DatabaseResult } from "../src/lib/db/proxy.ts";

const db = drizzle((sql, params, method) =>
  callDatabase<DatabaseResult>("/query", { sql, params, method }),
);

await migrate(
  db,
  async (queries) => {
    if (queries.length > 0) {
      await callDatabase("/batch", { queries: queries.map((sql) => ({ sql })) });
    }
    console.log(queries.length > 0 ? "Database updated." : "Database already up to date.");
  },
  { migrationsFolder: "./drizzle" },
);
