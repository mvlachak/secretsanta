import "server-only";
import { db } from "@/lib/db";
import { activityLog } from "@/lib/db/schema";

// What the system page says for each action. Nothing here may reveal who drew whom.
export const activityLabels = {
  "group.created": "started a group",
  "group.updated": "changed a group's details",
  "member.joined": "joined a group",
  "member.left": "left a group",
  "member.removed": "removed someone from a group",
  "wish.added": "added a wish",
  "wish.updated": "changed a wish",
  "wish.removed": "removed a wish",
  "couple.added": "kept two people apart in the draw",
  "couple.removed": "let two people draw each other again",
  "draw.done": "held the draw",
  "draw.repeated": "held the draw again",
  "draw.undone": "undid the draw",
  "gift.opened": "opened their gift",
  "account.created": "signed up",
  "account.deleted": "deleted their account",
} as const;

export type Activity = keyof typeof activityLabels;

export async function logActivity(action: Activity, userId: string) {
  await db.insert(activityLog).values({ action, userId });
}
