"use client";

import { useRef, useState, useTransition } from "react";
import type { ActionResult } from "@/app/(app)/groups/actions";
import { Button } from "@/components/ui/button";
import { FieldError, FieldGroup } from "@/components/ui/field";

/** A form that keeps what was typed when something needs fixing. */
export function ActionForm({
  action,
  submit,
  pendingLabel = "Saving…",
  variant = "default",
  resetOnSuccess = false,
  onSuccess,
  extra,
  children,
}: {
  action: (form: FormData) => Promise<ActionResult>;
  submit: string;
  pendingLabel?: string;
  variant?: React.ComponentProps<typeof Button>["variant"];
  resetOnSuccess?: boolean;
  onSuccess?: () => void;
  extra?: React.ReactNode;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLFormElement>(null);
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  return (
    <form
      ref={ref}
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        startTransition(async () => {
          setError(undefined);
          const result = await action(form);
          if (result && "error" in result) return setError(result.error);
          if (resetOnSuccess) ref.current?.reset();
          onSuccess?.();
        });
      }}
    >
      <FieldGroup>
        {children}
        {error && <FieldError>{error}</FieldError>}
        <div className="flex flex-wrap gap-3">
          <Button type="submit" variant={variant} disabled={pending}>
            {pending ? pendingLabel : submit}
          </Button>
          {extra}
        </div>
      </FieldGroup>
    </form>
  );
}
