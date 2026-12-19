import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { joinGroup } from "@/app/(app)/groups/actions";
import { ActionForm } from "@/components/action-form";
import { Character } from "@/components/pixel/character";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getSession } from "@/lib/auth-guards";
import { formatDay } from "@/lib/dates";
import { getInvite, getMembership } from "@/lib/groups";
import { LinkButton } from "@/components/link-button";

export const metadata: Metadata = { title: "You're invited", description: "Join a Secret Santa group." };

export default async function JoinPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const [session, invite] = await Promise.all([getSession(), getInvite(code)]);
  if (!invite) notFound();
  if (session && (await getMembership(invite.id, session.user.id))) redirect(`/groups/${invite.id}`);

  const details = [
    invite.budget && `Budget: ${invite.budget}`,
    invite.exchangeDate && `Gifts on ${formatDay(invite.exchangeDate)}`,
  ].filter(Boolean);
  const next = encodeURIComponent(`/join/${code}`);

  return (
    <>
      <SiteHeader />
      <main className="flex w-full justify-center px-4 pt-6">
        <Card className="w-full max-w-md">
          <CardHeader>
            <Character seed={invite.organiserName} hasPresent className="mb-2 w-20" />
            <CardTitle>
              <h1 className="wrap-anywhere">{invite.organiserName} invited you to {invite.name}</h1>
            </CardTitle>
            <CardDescription>
              {details.length > 0 ? `${details.join(". ")}.` : "It's a Secret Santa. Join, write a wish list, and wait for the draw."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {invite.drawnAt ? (
              <p>The names have already been drawn, so this group is closed. Ask {invite.organiserName} if they can undo the draw.</p>
            ) : session ? (
              <ActionForm action={joinGroup.bind(null, code)} submit="Join the group" pendingLabel="Joining…">
                <p>You&apos;ll join as <strong>{session.user.name}</strong>.</p>
              </ActionForm>
            ) : (
              <div className="flex flex-col gap-4">
                <p>You need an account, so that only you can open your match.</p>
                <div className="flex flex-wrap gap-3">
                  <LinkButton href={`/sign-up?next=${next}`}>Join the group</LinkButton>
                  <LinkButton variant="outline" href={`/sign-in?next=${next}`}>I have an account</LinkButton>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
      <SiteFooter />
    </>
  );
}
