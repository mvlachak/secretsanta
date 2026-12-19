import type { Metadata } from "next";
import { headers } from "next/headers";
import { Devices } from "@/components/settings/devices";
import { PasswordForm } from "@/components/settings/password-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { auth } from "@/lib/auth";
import { getSession, requireUser } from "@/lib/auth-guards";
import { formatMoment } from "@/lib/dates";

export const metadata: Metadata = { title: "Security" };

const firstMatch = (text: string, names: [RegExp, string][], fallback: string) =>
  names.find(([pattern]) => pattern.test(text))?.[1] ?? fallback;

function deviceName(agent?: string | null) {
  if (!agent) return "Unknown device";
  const browser = firstMatch(agent, [[/Edg/, "Edge"], [/Firefox|FxiOS/, "Firefox"], [/Chrome|CriOS/, "Chrome"], [/Safari/, "Safari"]], "A browser");
  const system = firstMatch(agent, [[/iPhone/, "iPhone"], [/iPad/, "iPad"], [/Android/, "Android"], [/Windows/, "Windows"], [/Mac OS/, "Mac"], [/Linux/, "Linux"]], "an unknown system");
  return `${browser} on ${system}`;
}

export default async function SecurityPage() {
  await requireUser();
  const requestHeaders = await headers();
  const [current, accounts, sessions] = await Promise.all([
    getSession(),
    auth.api.listUserAccounts({ headers: requestHeaders }),
    auth.api.listSessions({ headers: requestHeaders }),
  ]);
  const hasPassword = accounts.some((a) => a.providerId === "credential");
  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle><h2>{hasPassword ? "Change password" : "Set a password"}</h2></CardTitle>
          {!hasPassword && <CardDescription>You sign in with Google. Add a password to sign in with your email too.</CardDescription>}
        </CardHeader>
        <CardContent><PasswordForm hasPassword={hasPassword} /></CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle><h2>Where you&apos;re signed in</h2></CardTitle></CardHeader>
        <CardContent>
          <Devices
            devices={sessions.map((s) => ({
              id: s.id,
              name: deviceName(s.userAgent),
              detail: `Signed in ${formatMoment(new Date(s.createdAt))}`,
              isCurrent: s.id === current?.session.id,
            }))}
          />
        </CardContent>
      </Card>
    </>
  );
}
