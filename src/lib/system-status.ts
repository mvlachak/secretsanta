import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { googleEnabled } from "@/lib/env";

/** Says whether things are set up, never what they are set to. */
export async function getSystemStatus() {
  const database = await db.run(sql`select 1`).then(() => true, () => false);
  return [
    { name: "Database", ready: database, hint: "DATABASE_PROXY_URL and DATABASE_PROXY_TOKEN" },
    { name: "Google sign-in", ready: googleEnabled, hint: "GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET (always off on preview links)" },
    { name: "Sign-in secret", ready: Boolean(process.env.BETTER_AUTH_SECRET), hint: "BETTER_AUTH_SECRET" },
    { name: "Public address", ready: Boolean(process.env.APP_URL), hint: "APP_URL" },
    { name: "Admin list", ready: Boolean(process.env.ADMIN_EMAILS?.trim()), hint: "ADMIN_EMAILS" },
  ];
}
