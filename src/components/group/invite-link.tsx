"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export function InviteLink({ url, groupName }: { url: string; groupName: string }) {
  const [message, setMessage] = useState("");
  return (
    <Field>
      <FieldLabel htmlFor="invite">Invite link</FieldLabel>
      <Input id="invite" value={url} readOnly onFocus={(event) => event.target.select()} />
      <div className="flex flex-wrap items-center gap-3">
        <Button
          variant="secondary"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(url);
              setMessage("Copied");
            } catch {
              setMessage("Select the link above to copy it");
            }
          }}
        >
          Copy link
        </Button>
        <Button
          variant="outline"
          className="sm:hidden"
          onClick={() =>
            navigator.share
              ? navigator.share({ title: groupName, text: `Join ${groupName} on Secret Santa`, url }).catch(() => {})
              : setMessage("Sharing isn't available here. Copy the link instead.")
          }
        >
          Share
        </Button>
        <span role="status" className="text-highlight">{message}</span>
      </div>
    </Field>
  );
}
