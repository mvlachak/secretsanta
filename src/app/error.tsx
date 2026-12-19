"use client";

import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="m-auto flex flex-col items-center gap-5 p-6 text-center">
      <h1 className="font-heading text-4xl">The sleigh got stuck</h1>
      <p className="max-w-md text-muted-foreground">Something went wrong on our side. Nothing you saved is lost. Try again in a moment.</p>
      <Button onClick={reset}>Try again</Button>
    </main>
  );
}
