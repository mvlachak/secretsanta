import type { Metadata } from "next";
import Link from "next/link";
import { Character } from "@/components/pixel/character";
import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { requireUser } from "@/lib/auth-guards";
import { formatDay } from "@/lib/dates";
import { getMyGroups } from "@/lib/groups";
import { LinkButton } from "@/components/link-button";

export const metadata: Metadata = { title: "My groups" };

export default async function GroupsPage() {
  const user = await requireUser();
  const groups = await getMyGroups(user.id);
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-heading text-4xl">My groups</h1>
        {groups.length > 0 && <LinkButton href="/groups/new">Start a group</LinkButton>}
      </div>
      {groups.length === 0 ? (
        <Card>
          <Empty>
            <EmptyHeader>
              <EmptyMedia><Character seed={user.id} className="w-20" /></EmptyMedia>
              <EmptyTitle>No groups yet</EmptyTitle>
              <EmptyDescription>
                Start one for your family, friends or team. If someone sent you an invite link, open it to join theirs.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <LinkButton href="/groups/new">Start a group</LinkButton>
            </EmptyContent>
          </Empty>
        </Card>
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2">
          {groups.map((group) => (
            <li key={group.id}>
              <Card className="relative h-full hover:bg-muted">
                <CardHeader>
                  <CardTitle>
                    <Link href={`/groups/${group.id}`} className="after:absolute after:inset-0">{group.name}</Link>
                  </CardTitle>
                  <CardDescription>
                    {group.memberCount === 1 ? "Just you so far" : `${group.memberCount} people`}
                    {group.exchangeDate && ` · ${formatDay(group.exchangeDate)}`}
                    {group.organiserId === user.id && " · you organise"}
                  </CardDescription>
                  <CardAction>
                    <Badge variant={group.drawnAt ? "success" : "secondary"}>{group.drawnAt ? "Drawn" : "Waiting"}</Badge>
                  </CardAction>
                </CardHeader>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
