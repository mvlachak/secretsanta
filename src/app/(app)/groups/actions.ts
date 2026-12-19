"use server";

import { randomBytes } from "node:crypto";
import { and, eq, isNotNull, isNull, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { logActivity } from "@/lib/activity";
import { requireUser } from "@/lib/auth-guards";
import { changes, db } from "@/lib/db";
import { couples, groups, matches, members, wishes } from "@/lib/db/schema";
import { drawMatches } from "@/lib/draw";
import { getCouples, getInvite, getMembers, getMembership, getMyMatch } from "@/lib/groups";
import { nextOrganiser } from "@/lib/membership";

export type ActionResult = { error: string } | { ok: true };

const ALREADY_DRAWN = "The names have already been drawn, so this can't change now.";
const newInviteCode = () => randomBytes(16).toString("base64url");
const field = (form: FormData, name: string) => {
  const value = form.get(name);
  return typeof value === "string" ? value.trim() : "";
};

// Every action starts with one of these two. The person always comes from the
// session, never from the form.
async function asMember(groupId: string) {
  const user = await requireUser();
  const membership = await getMembership(z.string().parse(groupId), user.id);
  if (!membership) notFound();
  return { user, ...membership };
}

async function asOrganiser(groupId: string) {
  const membership = await asMember(groupId);
  if (!membership.isOrganiser) notFound();
  return membership;
}

const done = (groupId: string): ActionResult => {
  revalidatePath(`/groups/${groupId}`);
  return { ok: true };
};

const groupDetails = z.object({
  name: z.string().min(1, "Give your group a name.").max(60, "Keep the name under 60 characters."),
  budget: z.string().max(40, "Keep the budget under 40 characters."),
  exchangeDate: z.union([z.literal(""), z.iso.date("That date doesn't look right.")]),
});

function readGroupDetails(form: FormData) {
  const parsed = groupDetails.safeParse({
    name: field(form, "name"),
    budget: field(form, "budget"),
    exchangeDate: field(form, "exchangeDate"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { name, budget, exchangeDate } = parsed.data;
  return { values: { name, budget: budget || null, exchangeDate: exchangeDate || null } };
}

export async function createGroup(form: FormData): Promise<ActionResult> {
  const user = await requireUser();
  const details = readGroupDetails(form);
  if ("error" in details) return { error: details.error as string };

  const id = crypto.randomUUID();
  await db.batch([
    db.insert(groups).values({ id, ...details.values, organiserId: user.id, inviteCode: newInviteCode() }),
    db.insert(members).values({ groupId: id, userId: user.id }),
  ]);
  await logActivity("group.created", user.id);
  redirect(`/groups/${id}`);
}

export async function updateGroup(groupId: string, form: FormData): Promise<ActionResult> {
  const { user } = await asOrganiser(groupId);
  const details = readGroupDetails(form);
  if ("error" in details) return { error: details.error as string };
  await db.update(groups).set(details.values).where(eq(groups.id, groupId));
  await logActivity("group.updated", user.id);
  return done(groupId);
}

export async function joinGroup(inviteCode: string): Promise<ActionResult> {
  const user = await requireUser();
  const invite = await getInvite(z.string().parse(inviteCode));
  if (!invite) return { error: "This invite link no longer works. Ask the organiser for a new one." };

  if (!(await getMembership(invite.id, user.id))) {
    // Checked inside the statement, so nobody can slip in while names are drawn.
    const result = await db.run(sql`
      insert into members (id, group_id, user_id, joined_at)
      select ${crypto.randomUUID()}, id, ${user.id}, ${Date.now()} from groups
      where id = ${invite.id} and invite_code = ${inviteCode} and drawn_at is null
      on conflict do nothing`);
    if (changes(result) > 0) await logActivity("member.joined", user.id);
    else if (!(await getMembership(invite.id, user.id)))
      return { error: "The names have already been drawn, so this group is closed." };
  }
  redirect(`/groups/${invite.id}`);
}

const notDrawn = (groupId: string) =>
  sql`exists (select 1 from groups g where g.id = ${groupId} and g.drawn_at is null)`;

export async function leaveGroup(groupId: string): Promise<ActionResult> {
  const { user, memberId, isOrganiser } = await asMember(groupId);
  const isAlone = isOrganiser && (await getMembers(groupId)).length === 1;

  if (isAlone) {
    const gone = await db
      .delete(groups)
      .where(and(eq(groups.id, groupId), sql`(select count(*) from members m where m.group_id = ${groupId}) = 1`))
      .run();
    if (changes(gone) === 0) return { error: "Someone just joined. Refresh the page and try again." };
  } else {
    const [, left] = await db.batch([
      db
        .update(groups)
        .set({ organiserId: nextOrganiser(groupId, user.id) })
        .where(and(eq(groups.id, groupId), eq(groups.organiserId, user.id), isNull(groups.drawnAt))),
      db.delete(members).where(and(eq(members.id, memberId), notDrawn(groupId))),
    ]);
    if (changes(left) === 0) return { error: ALREADY_DRAWN };
  }
  await logActivity("member.left", user.id);
  redirect("/groups");
}

export async function removeMember(groupId: string, memberId: string): Promise<ActionResult> {
  const { user, memberId: ownId } = await asOrganiser(groupId);
  if (memberId === ownId) return { error: "To remove yourself, leave the group instead." };
  // A new link too, so the old one can't be used to come straight back.
  const [removed] = await db.batch([
    db
      .delete(members)
      .where(and(eq(members.id, z.string().parse(memberId)), eq(members.groupId, groupId), notDrawn(groupId))),
    db.update(groups).set({ inviteCode: newInviteCode() }).where(and(eq(groups.id, groupId), isNull(groups.drawnAt))),
  ]);
  if (changes(removed) === 0) return { error: "They couldn't be removed. Refresh the page to see why." };
  await logActivity("member.removed", user.id);
  return done(groupId);
}

const wish = z.object({
  text: z.string().min(1, "Write what you'd like.").max(200, "Keep each wish under 200 characters."),
  url: z.union([
    z.literal(""),
    z.url({ protocol: /^https?$/, error: "Links should start with https://" }).max(2000, "That link is too long."),
  ]),
});

function readWish(form: FormData) {
  const parsed = wish.safeParse({ text: field(form, "text"), url: field(form, "url") });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  return { values: { text: parsed.data.text, url: parsed.data.url || null } };
}

export async function addWish(groupId: string, form: FormData): Promise<ActionResult> {
  const { user, memberId } = await asMember(groupId);
  const input = readWish(form);
  if ("error" in input) return { error: input.error as string };
  await db.insert(wishes).values({ memberId, ...input.values! });
  await logActivity("wish.added", user.id);
  return done(groupId);
}

export async function updateWish(groupId: string, wishId: string, form: FormData): Promise<ActionResult> {
  const { user, memberId } = await asMember(groupId);
  const input = readWish(form);
  if ("error" in input) return { error: input.error as string };
  const updated = await db
    .update(wishes)
    .set(input.values!)
    .where(and(eq(wishes.id, z.string().parse(wishId)), eq(wishes.memberId, memberId)))
    .run();
  if (changes(updated) === 0) return { error: "That wish has been removed. Refresh the page to see your list." };
  await logActivity("wish.updated", user.id);
  return done(groupId);
}

export async function removeWish(groupId: string, wishId: string): Promise<ActionResult> {
  const { user, memberId } = await asMember(groupId);
  const gone = await db
    .delete(wishes)
    .where(and(eq(wishes.id, z.string().parse(wishId)), eq(wishes.memberId, memberId)))
    .run();
  if (changes(gone) > 0) await logActivity("wish.removed", user.id);
  return done(groupId);
}

export async function addCouple(groupId: string, form: FormData): Promise<ActionResult> {
  const { user, group } = await asOrganiser(groupId);
  if (group.drawnAt) return { error: ALREADY_DRAWN };
  const [memberAId, memberBId] = [field(form, "memberA"), field(form, "memberB")].sort();
  const inGroup = new Set((await getMembers(groupId)).map((m) => m.id));
  if (!inGroup.has(memberAId) || !inGroup.has(memberBId)) return { error: "Choose two people." };
  if (memberAId === memberBId) return { error: "Choose two different people." };
  // One couple each. Otherwise an organiser could rule out pairs until only one
  // draw is possible, and know everybody's match.
  const added = await db.run(sql`
    insert into couples (id, group_id, member_a_id, member_b_id)
    select ${crypto.randomUUID()}, ${groupId}, ${memberAId}, ${memberBId}
    where not exists (
      select 1 from couples where group_id = ${groupId}
        and (member_a_id in (${memberAId}, ${memberBId}) or member_b_id in (${memberAId}, ${memberBId}))
    )`);
  if (changes(added) === 0) return { error: "One of them is already in a couple. Each person can be in one." };
  await logActivity("couple.added", user.id);
  return done(groupId);
}

export async function removeCouple(groupId: string, coupleId: string): Promise<ActionResult> {
  const { user, group } = await asOrganiser(groupId);
  if (group.drawnAt) return { error: ALREADY_DRAWN };
  const gone = await db
    .delete(couples)
    .where(and(eq(couples.id, z.string().parse(coupleId)), eq(couples.groupId, groupId)))
    .run();
  if (changes(gone) > 0) await logActivity("couple.removed", user.id);
  return done(groupId);
}

/** Draws names. With `again`, replaces a finished draw among the same people. */
export async function holdDraw(groupId: string, again: boolean): Promise<ActionResult> {
  const { user, group } = await asOrganiser(groupId);
  if (Boolean(group.drawnAt) !== again)
    return { error: again ? "There's no draw to repeat yet." : "The names have already been drawn." };

  const [people, pairs] = await Promise.all([getMembers(groupId), getCouples(groupId)]);
  if (people.length < 3) return { error: "You need at least three people to draw names." };
  const drawn = drawMatches(
    people.map((m) => m.id),
    pairs.map((c) => [c.memberAId, c.memberBId] as const),
  );
  if (!drawn)
    return {
      error: "With these couples kept apart, there's no way for everyone to get someone. Invite another person or remove a couple.",
    };

  // Everything below depends on the first statement claiming the group, and
  // applies together or not at all. If somebody joined, left, or pressed the
  // button at the same moment, nothing is saved.
  const drawId = crypto.randomUUID();
  const mine = sql`exists (select 1 from groups where id = ${groupId} and draw_id = ${drawId})`;
  const rows = JSON.stringify(drawn.map(([giver, receiver]) => [crypto.randomUUID(), giver, receiver]));
  const [claimed] = await db.batch([
    db
      .update(groups)
      .set({ drawId, drawnAt: new Date(), drawLostAt: null })
      .where(
        and(
          eq(groups.id, groupId),
          group.drawId ? eq(groups.drawId, group.drawId) : isNull(groups.drawId),
          sql`(select count(*) from members m where m.group_id = ${groupId}) = ${people.length}`,
        ),
      ),
    db.delete(matches).where(and(eq(matches.groupId, groupId), mine)),
    db.run(sql`
      insert into matches (id, group_id, giver_id, receiver_id)
      select json_extract(value, '$[0]'), ${groupId}, json_extract(value, '$[1]'), json_extract(value, '$[2]')
      from json_each(${rows}) where ${mine}`),
  ]);
  if (changes(claimed) === 0)
    return { error: "The group changed just as you pressed the button. Refresh the page and try again." };

  await logActivity(again ? "draw.repeated" : "draw.done", user.id);
  return done(groupId);
}

export async function undoDraw(groupId: string): Promise<ActionResult> {
  const { user } = await asOrganiser(groupId);
  const [undone] = await db.batch([
    db
      .update(groups)
      .set({ drawId: null, drawnAt: null })
      .where(and(eq(groups.id, groupId), isNotNull(groups.drawnAt))),
    db.delete(matches).where(and(eq(matches.groupId, groupId), notDrawn(groupId))),
  ]);
  if (changes(undone) === 0) return { error: "There's no draw to undo." };
  await logActivity("draw.undone", user.id);
  return done(groupId);
}

/** Opens the signed-in person's own gift box. */
export async function openMyMatch(groupId: string): Promise<{ name: string } | { error: string }> {
  const { user, memberId } = await asMember(groupId);
  const match = await getMyMatch(groupId, user.id);
  if (!match) return { error: "The draw has changed. Refresh the page." };
  if (!match.openedAt) {
    await db.update(matches).set({ openedAt: new Date() }).where(eq(matches.giverId, memberId));
    await logActivity("gift.opened", user.id);
  }
  return { name: match.name };
}
