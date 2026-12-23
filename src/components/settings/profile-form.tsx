"use client";

import { useRouter } from "next/navigation";
import { ActionForm } from "@/components/action-form";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { MAX_NAME } from "@/lib/account-rules";
import { authClient } from "@/lib/auth-client";

export function ProfileForm({ name }: { name: string }) {
  const router = useRouter();
  return (
    <ActionForm
      submit="Save name"
      savedMessage="Name saved."
      onSuccess={() => router.refresh()}
      action={async (form) => {
        const next = String(form.get("name")).trim();
        if (!next) return { error: "Enter your name." };
        const { error } = await authClient.updateUser({ name: next });
        return error ? { error: error.message ?? "Your name couldn't be saved. Try again." } : { ok: true };
      }}
    >
      <Field>
        <FieldLabel htmlFor="name">Name</FieldLabel>
        <Input id="name" name="name" defaultValue={name} autoComplete="name" required maxLength={MAX_NAME} />
      </Field>
    </ActionForm>
  );
}
