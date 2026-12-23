import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware, getSessionFromCtx } from "better-auth/api";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { and, eq, isNotNull } from "drizzle-orm";
import { cleanName, isListedAdmin } from "@/lib/account-rules";
import { db } from "@/lib/db";
import * as schema from "@/lib/db/schema";
import { appUrl, googleEnabled, trustedOrigins } from "@/lib/env";
import { releaseMemberships } from "@/lib/membership";

export const auth = betterAuth({
  appName: "Secret Santa",
  baseURL: appUrl,
  trustedOrigins,
  database: drizzleAdapter(db, { provider: "sqlite", schema }),
  emailAndPassword: { enabled: true },
  socialProviders: googleEnabled
    ? {
        google: {
          clientId: process.env.GOOGLE_CLIENT_ID as string,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
          prompt: "select_account",
        },
      }
    : {},
  account: {
    // We don't send email yet, so nobody has proved they own the address on a
    // password account. Google must be connected from Settings while signed in.
    accountLinking: { disableImplicitLinking: true },
  },
  session: {
    // Keeps the devices list working for sessions older than a day. Deleting an
    // account asks for the password instead.
    freshAge: 0,
  },
  user: {
    additionalFields: {
      // input: false stops people from making themselves an admin.
      role: { type: ["user", "admin"], required: false, defaultValue: "user", input: false },
    },
    deleteUser: {
      enabled: true,
      beforeDelete: async (user) => releaseMemberships(user.id),
      afterDelete: async () => {
        await db.insert(schema.activityLog).values({ action: "account.deleted" });
      },
    },
  },
  hooks: {
    // Left to itself, the library only checks a password if one is sent.
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/delete-user" || ctx.body?.password) return;
      const session = await getSessionFromCtx(ctx);
      if (!session) return;
      const withPassword = await db.$count(
        schema.account,
        and(eq(schema.account.userId, session.user.id), isNotNull(schema.account.password)),
      );
      if (withPassword > 0) throw new APIError("BAD_REQUEST", { message: "Enter your password to delete your account." });
    }),
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => ({
          data: {
            ...user,
            name: cleanName(user.name),
            role: isListedAdmin(user, process.env.ADMIN_EMAILS) ? "admin" : "user",
          },
        }),
        after: async (user) => {
          await db.insert(schema.activityLog).values({ action: "account.created", userId: user.id });
        },
      },
      update: {
        before: async (user) => ({
          data: typeof user.name === "string" ? { ...user, name: cleanName(user.name) } : user,
        }),
      },
    },
  },
  rateLimit: {
    enabled: process.env.NODE_ENV === "production",
    storage: "database",
    customRules: {
      "/change-password": { window: 60, max: 5 },
      "/delete-user": { window: 60, max: 3 },
    },
  },
  plugins: [nextCookies()],
});
