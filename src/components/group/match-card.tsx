"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { openMyMatch } from "@/app/(app)/groups/actions";
import { Gift } from "@/components/pixel/gift";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";

const INTRO = "You're buying for… ";

/** The unopened gift. The name isn't on the page until the person taps. */
export function SealedGift({ groupId }: { groupId: string }) {
  const router = useRouter();
  const [name, setName] = useState<string>();
  const [typed, setTyped] = useState(0);
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();
  const letters = name ? [...INTRO, ...name, "!"] : [];
  const finished = name !== undefined && typed >= letters.length;

  useEffect(() => {
    if (name === undefined) return;
    if (finished) {
      const timer = setTimeout(() => router.refresh(), 1200);
      return () => clearTimeout(timer);
    }
    const instant = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = setTimeout(
      () => setTyped((n) => (instant ? letters.length : n + 1)),
      typed === 0 ? (instant ? 0 : 700) : 75,
    );
    return () => clearTimeout(timer);
  }, [name, typed, finished, letters.length, router]);

  const openGift = () =>
    startTransition(async () => {
      setError(undefined);
      const result = await openMyMatch(groupId);
      if ("error" in result) setError(result.error);
      else setName(result.name);
    });

  return (
    <div className="flex flex-col items-center gap-5 py-4 text-center">
      {name === undefined ? (
        // The button below does the same for keyboards and screen readers.
        <button type="button" tabIndex={-1} aria-hidden disabled={pending} onClick={openGift} className="cursor-pointer">
          <Gift className="w-36 animate-bob" />
        </button>
      ) : (
        <Gift isOpen className="w-36" />
      )}
      {name === undefined ? (
        <>
          <p className="text-lg">The names are drawn. Make sure nobody&apos;s looking over your shoulder.</p>
          <Button
            size="lg"
            disabled={pending}
            onClick={openGift}
          >
            {pending ? "Untying the ribbon…" : "Open your gift"}
          </Button>
        </>
      ) : (
        <p className="font-heading text-3xl sm:text-4xl">
          <span className="sr-only" role="status">You&apos;re buying for {name}</span>
          <span aria-hidden>
            {letters.slice(0, Math.min(typed, INTRO.length)).join("")}
            <span className="text-highlight wrap-anywhere">{letters.slice(INTRO.length, typed).join("")}</span>
            {!finished && "▌"}
          </span>
        </p>
      )}
      {error && <FieldError>{error}</FieldError>}
    </div>
  );
}
