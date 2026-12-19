import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { getSession } from "@/lib/auth-guards";
import { safeNext } from "@/lib/safe-next";
import { googleEnabled } from "@/lib/env";

export const metadata: Metadata = { title: "Sign in" };

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[]; error?: string | string[] }>;
}) {
  const { next: rawNext, error } = await searchParams;
  const next = safeNext(rawNext);
  if (await getSession()) redirect(next);
  return (
    <AuthForm
      mode="sign-in"
      next={next}
      google={googleEnabled}
      googleError={typeof error === "string" ? error : undefined}
    />
  );
}
