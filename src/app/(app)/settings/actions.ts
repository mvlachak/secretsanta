"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";
import type { ActionResult } from "@/app/(app)/groups/actions";
import { auth } from "@/lib/auth";
import { requireUser } from "@/lib/auth-guards";

/** For accounts that only use Google. Refused when a password already exists. */
export async function setFirstPassword(form: FormData): Promise<ActionResult> {
  await requireUser();
  const password = z.string().min(8).max(128).safeParse(form.get("newPassword"));
  if (!password.success) return { error: "Use between 8 and 128 characters." };
  try {
    await auth.api.setPassword({ body: { newPassword: password.data }, headers: await headers() });
  } catch {
    return { error: "The password couldn't be set. Refresh the page and try again." };
  }
  revalidatePath("/settings/security");
  return { ok: true };
}

/** Takes the session's id, so its secret token never has to reach the page. */
export async function signOutDevice(sessionId: string): Promise<ActionResult> {
  await requireUser();
  const requestHeaders = await headers();
  const sessions = await auth.api.listSessions({ headers: requestHeaders });
  const target = sessions.find((s) => s.id === sessionId);
  if (target) await auth.api.revokeSession({ body: { token: target.token }, headers: requestHeaders });
  revalidatePath("/settings/security");
  return { ok: true };
}

export async function signOutOtherDevices(): Promise<ActionResult> {
  await requireUser();
  await auth.api.revokeOtherSessions({ headers: await headers() });
  revalidatePath("/settings/security");
  return { ok: true };
}
