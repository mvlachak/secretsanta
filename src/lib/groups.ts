import "server-only";
import { and, asc, desc, eq, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/sqlite-core";
import { db } from "@/lib/db";
import { couples, groups, matches, members, user, wishes } from "@/lib/db/schema";

const memberCount = sql<number>`(select count(*) from members m where m.group_id = ${sql.raw('"groups"."id"')})`;

export function getMyGroups(userId: string) {
  return db
    .select({
      id: groups.id,
      name: groups.name,
      exchangeDate: groups.exchangeDate,
      drawnAt: groups.drawnAt,
      organiserId: groups.organiserId,
      memberCount,
    })
    .from(members)
    .innerJoin(groups, eq(groups.id, members.groupId))
    .where(eq(members.userId, userId))
    .orderBy(desc(groups.createdAt));
}

/** The group and this person's place in it, or null if they aren't a member. */
export async function getMembership(groupId: string, userId: string) {
  const [row] = await db
    .select({ group: groups, memberId: members.id })
    .from(members)
    .innerJoin(groups, eq(groups.id, members.groupId))
    .where(and(eq(members.groupId, groupId), eq(members.userId, userId)))
    .limit(1);
  if (!row) return null;
  return { ...row, isOrganiser: row.group.organiserId === userId };
}

/** Names and who is ready. Never what anyone wished for. */
export function getMembers(groupId: string) {
  return db
    .select({
      id: members.id,
      userId: members.userId,
      name: user.name,
      wishCount: sql<number>`(select count(*) from wishes w where w.member_id = ${sql.raw('"members"."id"')})`,
    })
    .from(members)
    .innerJoin(user, eq(user.id, members.userId))
    .where(eq(members.groupId, groupId))
    .orderBy(asc(members.joinedAt));
}

export function getWishes(memberId: string) {
  return db
    .select({ id: wishes.id, text: wishes.text, url: wishes.url })
    .from(wishes)
    .where(eq(wishes.memberId, memberId))
    .orderBy(asc(wishes.createdAt));
}

export function getCouples(groupId: string) {
  return db
    .select({ id: couples.id, memberAId: couples.memberAId, memberBId: couples.memberBId })
    .from(couples)
    .where(eq(couples.groupId, groupId));
}

/**
 * The only place a match is read for display. It takes the signed-in person's
 * own user id, so there is no way to ask for anybody else's.
 */
export async function getMyMatch(groupId: string, userId: string) {
  const receiver = alias(members, "receiver");
  const [row] = await db
    .select({
      receiverId: receiver.id,
      name: user.name,
      openedAt: matches.openedAt,
    })
    .from(matches)
    .innerJoin(members, eq(members.id, matches.giverId))
    .innerJoin(receiver, eq(receiver.id, matches.receiverId))
    .innerJoin(user, eq(user.id, receiver.userId))
    .where(and(eq(matches.groupId, groupId), eq(members.userId, userId)))
    .limit(1);
  return row ?? null;
}

/** What somebody holding the link may know before joining: no member names. */
export async function getInvite(inviteCode: string) {
  const [row] = await db
    .select({
      id: groups.id,
      name: groups.name,
      organiserName: user.name,
      budget: groups.budget,
      exchangeDate: groups.exchangeDate,
      drawnAt: groups.drawnAt,
    })
    .from(groups)
    .innerJoin(user, eq(user.id, groups.organiserId))
    .where(eq(groups.inviteCode, inviteCode))
    .limit(1);
  return row ?? null;
}
