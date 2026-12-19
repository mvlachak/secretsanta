import type { Metadata } from "next";
import { headers } from "next/headers";
import { DeleteAccount } from "@/components/settings/delete-account";
import { GoogleConnection } from "@/components/settings/google-connection";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { auth } from "@/lib/auth";
import { requireUser } from "@/lib/auth-guards";
import { googleEnabled } from "@/lib/env";
import { getMyGroups } from "@/lib/groups";
import { LinkButton } from "@/components/link-button";

export const metadata: Metadata = { title: "Account" };

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const user = await requireUser();
  const [{ error }, accounts, groups] = await Promise.all([
    searchParams,
    auth.api.listUserAccounts({ headers: await headers() }),
    getMyGroups(user.id),
  ]);
  const hasPassword = accounts.some((a) => a.providerId === "credential");
  const googleAccountId = accounts.find((a) => a.providerId === "google")?.id;

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle><h2>How you sign in</h2></CardTitle>
          <CardDescription className="wrap-anywhere">
            {user.email}. Changing your email isn&apos;t possible yet, because the app doesn&apos;t send email.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <GoogleConnection accountId={googleAccountId} available={googleEnabled} canDisconnect={hasPassword} failed={Boolean(error)} />
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle><h2>Your data</h2></CardTitle>
          <CardDescription>Your profile, groups, wish lists, and the matches you&apos;ve opened, in one file.</CardDescription>
        </CardHeader>
        <CardContent>
          <LinkButton variant="secondary" href="/settings/export" prefetch={false} download>Download my data</LinkButton>
        </CardContent>
      </Card>
      <Card className="mt-8">
        <CardHeader>
          <CardTitle><h2>Delete account</h2></CardTitle>
          <CardDescription>
            This deletes your account and all your wish lists straight away. It can&apos;t be undone.
            {groups.length > 0 &&
              ` You'll leave ${groups.length === 1 ? "your group" : `all ${groups.length} of your groups`}. Any you organise pass to whoever joined first, and any finished draw you're part of is undone.`}
            {groups.some((g) => g.memberCount === 1) && " Groups with nobody else in them are deleted."}
          </CardDescription>
        </CardHeader>
        <CardContent><DeleteAccount email={user.email} hasPassword={hasPassword} /></CardContent>
      </Card>
    </>
  );
}
