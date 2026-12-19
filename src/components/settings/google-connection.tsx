"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ConfirmAction } from "@/components/confirm-action";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { authClient } from "@/lib/auth-client";

export function GoogleConnection({
  accountId,
  available,
  canDisconnect,
  failed,
}: {
  accountId?: string;
  available: boolean;
  canDisconnect: boolean;
  failed: boolean;
}) {
  const connected = accountId !== undefined;
  const router = useRouter();
  const [error, setError] = useState(
    failed ? "Google couldn't be connected. Use the Google account with the same email address as this one." : undefined,
  );
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="flex items-center gap-3">
          Google <Badge variant={connected ? "success" : "secondary"}>{connected ? "Connected" : "Not connected"}</Badge>
        </span>
        {accountId && canDisconnect && (
          <ConfirmAction
            label="Disconnect"
            title="Disconnect Google?"
            description="You'll sign in with your email and password instead."
            confirm="Disconnect"
            action={async () => {
              const { error } = await authClient.unlinkAccount({ accountId });
              if (error) return { error: "Google couldn't be disconnected. Try again." };
              router.refresh();
              return { ok: true };
            }}
          />
        )}
        {!connected && available && (
          <Button
            variant="secondary"
            onClick={async () => {
              const { error } = await authClient.linkSocial({
                provider: "google",
                callbackURL: "/settings/account",
                errorCallbackURL: "/settings/account",
              });
              if (error) setError("Google isn't available right now.");
            }}
          >
            Connect Google
          </Button>
        )}
      </div>
      {!connected && !available && <p className="text-muted-foreground">Google sign-in isn&apos;t set up here.</p>}
      {error && <FieldError>{error}</FieldError>}
    </div>
  );
}
