"use client";

import { useState, useTransition } from "react";
import type { ActionResult } from "@/app/(app)/groups/actions";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";

/** A button that says what will happen before it does anything. */
export function ConfirmAction({
  label,
  ariaLabel,
  title,
  description,
  confirm,
  action,
  variant = "outline",
  confirmVariant = "destructive",
  size,
}: {
  label: string;
  ariaLabel?: string;
  title: string;
  description: string;
  confirm: string;
  action: () => Promise<ActionResult>;
  variant?: React.ComponentProps<typeof Button>["variant"];
  confirmVariant?: React.ComponentProps<typeof Button>["variant"];
  size?: React.ComponentProps<typeof Button>["size"];
}) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        setError(undefined);
      }}
    >
      <AlertDialogTrigger render={<Button variant={variant} size={size} aria-label={ariaLabel} />}>
        {label}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        {error && <FieldError>{error}</FieldError>}
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <Button
            variant={confirmVariant}
            disabled={pending}
            onClick={() =>
              startTransition(async () => {
                const result = await action();
                if (result && "error" in result) setError(result.error);
                else setOpen(false);
              })
            }
          >
            {pending ? "One moment…" : confirm}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
