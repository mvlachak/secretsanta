"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ActionForm } from "@/components/action-form";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";

export function DeleteAccount({ email, hasPassword }: { email: string; hasPassword: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  if (!open) return <Button variant="destructive" onClick={() => setOpen(true)}>Delete my account</Button>;
  return (
    <ActionForm
      submit="Delete my account for good"
      pendingLabel="Deleting…"
      variant="destructive"
      extra={<Button variant="outline" onClick={() => setOpen(false)}>Keep my account</Button>}
      onSuccess={() => {
        router.replace("/");
        router.refresh();
      }}
      action={async (form) => {
        if (String(form.get("confirmEmail")).trim().toLowerCase() !== email.toLowerCase())
          return { error: "That isn't the email on this account." };
        const { error } = await authClient.deleteUser(hasPassword ? { password: String(form.get("password")) } : {});
        return error ? { error: error.message ?? "Your account couldn't be deleted. Try again." } : { ok: true };
      }}
    >
      <Field>
        <FieldLabel htmlFor="confirmEmail">Type your email to confirm</FieldLabel>
        <Input id="confirmEmail" name="confirmEmail" type="email" autoComplete="off" placeholder={email} required />
      </Field>
      {hasPassword && (
        <Field>
          <FieldLabel htmlFor="password">Password</FieldLabel>
          <Input id="password" name="password" type="password" autoComplete="current-password" required />
        </Field>
      )}
    </ActionForm>
  );
}
