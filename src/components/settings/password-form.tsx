"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { setFirstPassword } from "@/app/(app)/settings/actions";
import { ActionForm } from "@/components/action-form";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";

export function PasswordForm({ hasPassword }: { hasPassword: boolean }) {
  const router = useRouter();
  const [saved, setSaved] = useState(false);
  return (
    <ActionForm
      submit={hasPassword ? "Change password" : "Set password"}
      resetOnSuccess
      onSuccess={() => {
        setSaved(true);
        router.refresh();
      }}
      action={async (form) => {
        setSaved(false);
        if (!hasPassword) return setFirstPassword(form);
        const { error } = await authClient.changePassword({
          currentPassword: String(form.get("currentPassword")),
          newPassword: String(form.get("newPassword")),
          revokeOtherSessions: true,
        });
        return error ? { error: error.message ?? "The password couldn't be changed. Try again." } : { ok: true };
      }}
    >
      {hasPassword && (
        <Field>
          <FieldLabel htmlFor="currentPassword">Current password</FieldLabel>
          <Input id="currentPassword" name="currentPassword" type="password" autoComplete="current-password" required />
        </Field>
      )}
      <Field>
        <FieldLabel htmlFor="newPassword">New password</FieldLabel>
        <Input id="newPassword" name="newPassword" type="password" autoComplete="new-password" required minLength={8} maxLength={128} />
        <FieldDescription>At least 8 characters.{hasPassword && " Your other devices will be signed out."}</FieldDescription>
      </Field>
      {saved && <p role="status" className="text-highlight">Password saved.</p>}
    </ActionForm>
  );
}
