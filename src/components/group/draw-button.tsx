"use client";

import { useEffect, useState, useTransition } from "react";
import { holdDraw } from "@/app/(app)/groups/actions";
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

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function DrawButton({
  groupId,
  names,
  notReady,
  again = false,
}: {
  groupId: string;
  names: string[];
  notReady: string[];
  again?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();
  const [shown, setShown] = useState(0);

  // The names flicking past are only for show. The real draw is on the server.
  useEffect(() => {
    if (!pending || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setShown((n) => n + 1), 90);
    return () => clearInterval(timer);
  }, [pending]);

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (pending) return;
        setOpen(next);
        setError(undefined);
      }}
    >
      <AlertDialogTrigger render={<Button size={again ? "default" : "lg"} variant={again ? "outline" : "default"} />}>
        {again ? "Draw again" : "Draw names"}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{again ? "Draw all the names again?" : `Draw names for ${names.length} people?`}</AlertDialogTitle>
          <AlertDialogDescription>
            {again
              ? "Everyone gets a new match and a new gift to open. Anyone who has started shopping will need to know."
              : "Nobody can join or leave after this. You'll only see your own match."}
            {!again && notReady.length > 0 && ` Still no wish list from ${new Intl.ListFormat("en-GB").format(notReady)}. They can add one later.`}
          </AlertDialogDescription>
        </AlertDialogHeader>
        {pending && (
          <p className="truncate text-center font-heading text-3xl text-highlight" aria-hidden>
            {names[shown % names.length]}
          </p>
        )}
        {error && <FieldError>{error}</FieldError>}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
          <Button
            disabled={pending}
            onClick={() =>
              startTransition(async () => {
                setError(undefined);
                const [result] = await Promise.all([holdDraw(groupId, again), pause(1500)]);
                if ("error" in result) setError(result.error);
                else setOpen(false);
              })
            }
          >
            {pending ? "Drawing…" : again ? "Draw again" : "Draw names"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
