import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ActionForm } from "@/components/action-form";
import { ConfirmAction } from "@/components/confirm-action";
import { DrawButton } from "@/components/group/draw-button";
import { InviteLink } from "@/components/group/invite-link";
import { SealedGift } from "@/components/group/match-card";
import { WishList } from "@/components/group/wish-list";
import { WishText } from "@/components/group/wish-text";
import { GroupFields } from "@/components/group-fields";
import { Character } from "@/components/pixel/character";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { requireUser } from "@/lib/auth-guards";
import { formatDay } from "@/lib/dates";
import { appUrl } from "@/lib/env";
import { getCouples, getMembers, getMembership, getMyMatch, getWishes } from "@/lib/groups";
import { addCouple, leaveGroup, removeCouple, removeMember, undoDraw, updateGroup } from "../actions";

export const metadata: Metadata = { title: "Group" };

export default async function GroupPage({ params }: { params: Promise<{ id: string }> }) {
  const [{ id }, user] = await Promise.all([params, requireUser()]);
  const membership = await getMembership(id, user.id);
  if (!membership) notFound();
  const { group, memberId, isOrganiser } = membership;
  const drawn = group.drawnAt !== null;

  const [members, myWishes, match, couples] = await Promise.all([
    getMembers(id),
    getWishes(memberId),
    drawn ? getMyMatch(id, user.id) : null,
    isOrganiser ? getCouples(id) : [],
  ]);
  // Until the gift is opened, nothing about the match is sent to the browser.
  const opened = match?.openedAt ? match : null;
  const matchWishes = opened ? await getWishes(opened.receiverId) : [];

  const organiser = members.find((m) => m.userId === group.organiserId);
  const notReady = members.filter((m) => m.wishCount === 0).map((m) => m.name);
  const names = members.map((m) => m.name);
  const missing = 3 - members.length;

  return (
    <>
      <div className="flex flex-col gap-2">
        <h1 className="font-heading text-4xl wrap-anywhere">{group.name}</h1>
        <p className="text-muted-foreground">
          {[
            group.exchangeDate && `Gifts on ${formatDay(group.exchangeDate)}`,
            group.budget && `Budget: ${group.budget}`,
            isOrganiser ? "You organise this group" : `Organised by ${organiser?.name ?? "someone"}`,
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
      </div>

      {group.drawLostAt && !drawn && (
        <Alert>
          <AlertTitle>The draw was undone</AlertTitle>
          <AlertDescription>
            Someone in this group deleted their account, so the old matches no longer work.{" "}
            {isOrganiser ? "Draw names again when you're ready." : `${organiser?.name ?? "The organiser"} needs to draw names again.`}
          </AlertDescription>
        </Alert>
      )}

      <Card>
        {drawn ? (
          <>
            {opened ? (
              <>
                <CardHeader>
                  <CardDescription>You&apos;re buying for</CardDescription>
                  <CardTitle className="flex items-center gap-3 text-4xl text-highlight">
                    <Character seed={opened.receiverId} hasPresent={matchWishes.length > 0} />
                    <h2 className="min-w-0 wrap-anywhere">{opened.name}</h2>
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-3">
                  <h3 className="font-heading text-xl">Their wish list</h3>
                  {matchWishes.length > 0 ? (
                    <ul className="flex flex-col gap-3">
                      {matchWishes.map((wish) => <li key={wish.id} className="flex gap-2"><span aria-hidden className="text-highlight">■</span><WishText wish={wish} /></li>)}
                    </ul>
                  ) : (
                    <p className="text-muted-foreground">Nothing on it yet. Check back later, they can still add to it.</p>
                  )}
                </CardContent>
              </>
            ) : match ? (
              <CardContent><SealedGift key={group.drawId} groupId={id} /></CardContent>
            ) : null}
            {isOrganiser && (
              <CardContent className="flex flex-wrap gap-3 border-t-3 border-muted pt-5">
                <DrawButton groupId={id} names={names} notReady={[]} again />
                <ConfirmAction
                  label="Undo the draw"
                  title="Undo the draw?"
                  description="Everyone's match disappears and the group opens again, so people can join or leave. Then you can draw names again."
                  confirm="Undo the draw"
                  action={undoDraw.bind(null, id)}
                />
              </CardContent>
            )}
          </>
        ) : (
          <>
            <CardHeader>
              <CardTitle><h2>{isOrganiser ? "The draw" : "Waiting for the draw"}</h2></CardTitle>
              <CardDescription>
                {missing > 0
                  ? `You need ${missing} more ${missing === 1 ? "person" : "people"} before names can be drawn.`
                  : isOrganiser
                    ? "Draw when everyone has joined. Nobody can join afterwards."
                    : `${organiser?.name ?? "The organiser"} will draw the names once everyone has joined.`}
              </CardDescription>
            </CardHeader>
            {isOrganiser && (
              <CardContent className="flex flex-col gap-6">
                {missing <= 0 && <div><DrawButton groupId={id} names={names} notReady={notReady} /></div>}
                <InviteLink url={`${appUrl}/join/${group.inviteCode}`} groupName={group.name} />
              </CardContent>
            )}
          </>
        )}
      </Card>

      <Card>
        <CardHeader>
          <CardTitle><h2>Your wish list</h2></CardTitle>
          <CardDescription>
            {drawn ? "Only the person buying for you can see this. You can still change it." : "Only the person who draws you will see this."}
          </CardDescription>
        </CardHeader>
        <CardContent><WishList groupId={id} wishes={myWishes} /></CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle><h2>Who&apos;s in ({members.length})</h2></CardTitle>
          <CardDescription>Anyone holding a present has written a wish list.</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="grid gap-4 sm:grid-cols-2">
            {members.map((member) => (
              <li key={member.id} className="flex items-center gap-3">
                <Character seed={member.id} hasPresent={member.wishCount > 0} />
                <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
                  <span className="wrap-anywhere">
                    {member.name}
                    {member.id === memberId && " (you)"}
                    {member.userId === group.organiserId && <span className="text-muted-foreground">, organiser</span>}
                  </span>
                  <Badge variant={member.wishCount > 0 ? "success" : "secondary"}>{member.wishCount > 0 ? "Wish list ready" : "No wish list yet"}</Badge>
                </div>
                {isOrganiser && !drawn && member.id !== memberId && (
                  <ConfirmAction
                    label="Remove"
                    ariaLabel={`Remove ${member.name}`}
                    size="sm"
                    title={`Remove ${member.name}?`}
                    description="They lose access to this group and their wish list here is deleted. The invite link changes too, so send the new one to anyone who hasn't joined yet."
                    confirm="Remove them"
                    action={removeMember.bind(null, id, member.id)}
                  />
                )}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {isOrganiser && !drawn && members.length > 1 && (
        <Card>
          <CardHeader>
            <CardTitle><h2>Couples</h2></CardTitle>
            <CardDescription>Pairs who shouldn&apos;t get each other. Each person can be in one. Only you can see this list.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-6">
            {couples.length === 0 ? (
              <p className="text-muted-foreground">Nobody&apos;s kept apart yet. Anyone can draw anyone.</p>
            ) : (
              <ul className="flex flex-col gap-3">
                {couples.map((couple) => {
                  const pair = members
                    .filter((m) => m.id === couple.memberAId || m.id === couple.memberBId)
                    .map((m) => m.name)
                    .join(" and ");
                  return (
                    <li key={couple.id} className="flex flex-wrap items-center justify-between gap-3">
                      <span className="wrap-anywhere">{pair}</span>
                      <ConfirmAction
                        label="Remove"
                        ariaLabel={`Remove ${pair}`}
                        size="sm"
                        title="Remove this couple?"
                        description={`${pair} will be able to draw each other.`}
                        confirm="Remove couple"
                        action={removeCouple.bind(null, id, couple.id)}
                      />
                    </li>
                  );
                })}
              </ul>
            )}
            <ActionForm action={addCouple.bind(null, id)} submit="Keep apart" variant="secondary" resetOnSuccess>
              <div className="grid gap-5 sm:grid-cols-2">
                {(["memberA", "memberB"] as const).map((field, i) => (
                  <Field key={field}>
                    <FieldLabel htmlFor={field}>{i === 0 ? "First person" : "Second person"}</FieldLabel>
                    <NativeSelect id={field} name={field} className="w-full" defaultValue="" required>
                      <NativeSelectOption value="" disabled>Choose someone</NativeSelectOption>
                      {members.map((m) => <NativeSelectOption key={m.id} value={m.id}>{m.name}</NativeSelectOption>)}
                    </NativeSelect>
                  </Field>
                ))}
              </div>
            </ActionForm>
          </CardContent>
        </Card>
      )}

      {isOrganiser && (
        <Card>
          <CardHeader><CardTitle><h2>Group details</h2></CardTitle></CardHeader>
          <CardContent>
            <ActionForm action={updateGroup.bind(null, id)} submit="Save details" savedMessage="Details saved." variant="secondary">
              <GroupFields name={group.name} budget={group.budget} exchangeDate={group.exchangeDate} />
            </ActionForm>
          </CardContent>
        </Card>
      )}

      {!drawn && (
        <div>
          <ConfirmAction
            label="Leave this group"
            title={`Leave ${group.name}?`}
            description={
              isOrganiser
                ? members.length > 1
                  ? `Your wish list here is deleted, and ${members.find((m) => m.id !== memberId)?.name} becomes the organiser.`
                  : "You're the only one here, so the group is deleted."
                : "Your wish list here is deleted. You can come back with the invite link until the draw."
            }
            confirm="Leave group"
            action={leaveGroup.bind(null, id)}
          />
        </div>
      )}
    </>
  );
}
