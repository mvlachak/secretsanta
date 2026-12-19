import "server-only";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { auth } from "@/lib/auth";

export const getSession = cache(async () => auth.api.getSession({ headers: await headers() }));

export async function requireUser() {
  const session = await getSession();
  if (!session) redirect("/sign-in");
  return session.user;
}

/** Anyone but the app's owner gets a plain "not found". */
export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "admin") notFound();
  return user;
}

/** Only paths inside this app, so a link can't send someone elsewhere after signing in. */
export function safeNext(next: unknown) {
  return typeof next === "string" && /^\/(?![/\\])[\w\-/]*$/.test(next) ? next : "/groups";
}
