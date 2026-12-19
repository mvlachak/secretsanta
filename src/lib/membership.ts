import { and, eq, ne, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { groups, matches, members } from "@/lib/db/schema";

/** Whoever joined first, apart from the person leaving. Looked up as it's saved. */
export const nextOrganiser = (groupId: string, leavingUserId: string) =>
  sql<string>`(select m.user_id from members m where m.group_id = ${groupId} and m.user_id <> ${leavingUserId} order by m.joined_at limit 1)`;

/**
 * Called just before an account is deleted. A group the person organises passes
 * to whoever joined first, or goes if nobody is left. A finished draw they were
 * part of is undone, because someone would otherwise have nobody to buy for.
 */
export async function releaseMemberships(userId: string) {
  const mine = await db
    .select({ group: groups })
    .from(members)
    .innerJoin(groups, eq(groups.id, members.groupId))
    .where(eq(members.userId, userId));

  for (const { group } of mine) {
    const others = await db.$count(members, and(eq(members.groupId, group.id), ne(members.userId, userId)));
    if (others === 0) {
      await db.delete(groups).where(eq(groups.id, group.id));
      continue;
    }
    await db.batch([
      db
        .update(groups)
        .set({
          organiserId: sql`case when ${groups.organiserId} = ${userId} then ${nextOrganiser(group.id, userId)} else ${groups.organiserId} end`,
          drawLostAt: sql`case when ${groups.drawnAt} is not null then ${Date.now()} else ${groups.drawLostAt} end`,
          drawId: null,
          drawnAt: null,
        })
        .where(eq(groups.id, group.id)),
      db.delete(matches).where(eq(matches.groupId, group.id)),
      db.delete(members).where(and(eq(members.groupId, group.id), eq(members.userId, userId))),
    ]);
  }
}
