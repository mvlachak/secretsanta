import { defineConfig } from "drizzle-kit";

// Only used to write migration files. scripts/migrate.ts applies them.
export default defineConfig({
  schema: "./src/lib/db/schema.ts",
  out: "./drizzle",
  dialect: "sqlite",
});
