"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { MAX_NAME } from "@/lib/account-rules";
import { authClient } from "@/lib/auth-client";

const googleErrors: Record<string, string> = {
  account_not_linked:
    "You already have an account with that email and a password. Sign in with the password, then connect Google in Settings.",
  access_denied: "Google sign-in was cancelled.",
};

export function AuthForm({
  mode,
  next,
  google,
  googleError,
}: {
  mode: "sign-in" | "sign-up";
  next: string;
  google: boolean;
  googleError?: string;
}) {
  const router = useRouter();
  const isNew = mode === "sign-up";
  const query = next === "/groups" ? "" : `?next=${encodeURIComponent(next)}`;
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(
    googleError ? (googleErrors[googleError] ?? "Google sign-in didn't finish. Please try again.") : undefined,
  );

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email")).trim();
    const password = String(form.get("password"));
    setPending(true);
    setError(undefined);
    const { error } = isNew
      ? await authClient.signUp.email({ name: String(form.get("name")).trim(), email, password })
      : await authClient.signIn.email({ email, password });
    if (error) {
      setPending(false);
      setError(error.status === 429 ? "Too many tries. Wait a moment, then try again." : (error.message ?? "That didn't work. Please try again."));
      return;
    }
    router.replace(next);
    router.refresh();
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>
          <h1>{isNew ? "Create your account" : "Welcome back"}</h1>
        </CardTitle>
        <CardDescription>
          {isNew ? "Your group will see your name, so use the one they know." : "Sign in to see your groups."}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        {google && (
          <Button
            variant="secondary"
            disabled={pending}
            onClick={async () => {
              setPending(true);
              const { error } = await authClient.signIn.social({
                provider: "google",
                callbackURL: next,
                errorCallbackURL: `/sign-in${query}`,
              });
              if (error) {
                setPending(false);
                setError("Google sign-in isn't available right now.");
              }
            }}
          >
            Continue with Google
          </Button>
        )}
        <form onSubmit={onSubmit}>
          <FieldGroup>
            {isNew && (
              <Field>
                <FieldLabel htmlFor="name">Name</FieldLabel>
                <Input id="name" name="name" autoComplete="name" required maxLength={MAX_NAME} />
              </Field>
            )}
            <Field>
              <FieldLabel htmlFor="email">Email</FieldLabel>
              <Input id="email" name="email" type="email" autoComplete="email" required />
            </Field>
            <Field>
              <FieldLabel htmlFor="password">Password</FieldLabel>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete={isNew ? "new-password" : "current-password"}
                required
                minLength={8}
              />
              {isNew && (
                <FieldDescription>
                  At least 8 characters. Keep it somewhere safe: we can&apos;t reset passwords yet.
                </FieldDescription>
              )}
            </Field>
            {error && <FieldError>{error}</FieldError>}
            <Button type="submit" disabled={pending}>
              {pending ? "One moment…" : isNew ? "Create account" : "Sign in"}
            </Button>
          </FieldGroup>
        </form>
        <p className="text-muted-foreground">
          {isNew ? "Already have an account? " : "New here? "}
          <Link href={`${isNew ? "/sign-in" : "/sign-up"}${query}`} className="text-highlight underline underline-offset-4">
            {isNew ? "Sign in" : "Create an account"}
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
