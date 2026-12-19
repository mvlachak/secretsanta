import { index, integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";
import { user } from "./auth-schema";

export * from "./auth-schema";

const id = () =>
  text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID());
const createdAt = () =>
  integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date());

export const groups = sqliteTable("groups", {
  id: id(),
  name: text("name").notNull(),
  organiserId: text("organiser_id")
    .notNull()
    .references(() => user.id),
  budget: text("budget"),
  exchangeDate: text("exchange_date"), // YYYY-MM-DD
  inviteCode: text("invite_code").notNull().unique(),
  // Set together. While set, nobody can join, leave or be removed.
  drawId: text("draw_id"),
  drawnAt: integer("drawn_at", { mode: "timestamp_ms" }),
  // Set when somebody deleting their account undid a finished draw.
  drawLostAt: integer("draw_lost_at", { mode: "timestamp_ms" }),
  createdAt: createdAt(),
});

export const members = sqliteTable(
  "members",
  {
    id: id(),
    groupId: text("group_id")
      .notNull()
      .references(() => groups.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    joinedAt: integer("joined_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (t) => [uniqueIndex("members_group_user").on(t.groupId, t.userId), index("members_user").on(t.userId)],
);

export const wishes = sqliteTable(
  "wishes",
  {
    id: id(),
    memberId: text("member_id")
      .notNull()
      .references(() => members.id, { onDelete: "cascade" }),
    text: text("text").notNull(),
    url: text("url"),
    createdAt: createdAt(),
  },
  (t) => [index("wishes_member").on(t.memberId)],
);

// A pair who must not draw each other, in either direction. The smaller id is
// always stored first, so a pair can only be saved once.
export const couples = sqliteTable(
  "couples",
  {
    id: id(),
    groupId: text("group_id")
      .notNull()
      .references(() => groups.id, { onDelete: "cascade" }),
    memberAId: text("member_a_id")
      .notNull()
      .references(() => members.id, { onDelete: "cascade" }),
    memberBId: text("member_b_id")
      .notNull()
      .references(() => members.id, { onDelete: "cascade" }),
  },
  (t) => [uniqueIndex("couples_pair").on(t.memberAId, t.memberBId), index("couples_group").on(t.groupId)],
);

// Secret. Only ever read for the signed-in giver: see getMyMatch in groups.ts.
export const matches = sqliteTable(
  "matches",
  {
    id: id(),
    groupId: text("group_id")
      .notNull()
      .references(() => groups.id, { onDelete: "cascade" }),
    giverId: text("giver_id")
      .notNull()
      .unique()
      .references(() => members.id, { onDelete: "cascade" }),
    receiverId: text("receiver_id")
      .notNull()
      .unique()
      .references(() => members.id, { onDelete: "cascade" }),
    openedAt: integer("opened_at", { mode: "timestamp_ms" }),
  },
  (t) => [index("matches_group").on(t.groupId)],
);

export const activityLog = sqliteTable(
  "activity_log",
  {
    id: id(),
    userId: text("user_id").references(() => user.id, { onDelete: "set null" }),
    action: text("action").notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("activity_created").on(t.createdAt)],
);
