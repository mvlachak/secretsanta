import { desc, eq } from "drizzle-orm";
import type { Metadata } from "next";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { activityLabels, type Activity } from "@/lib/activity";
import { requireAdmin } from "@/lib/auth-guards";
import { formatMoment } from "@/lib/dates";
import { db } from "@/lib/db";
import { activityLog, user } from "@/lib/db/schema";
import { getSystemStatus } from "@/lib/system-status";

export const metadata: Metadata = { title: "System" };

export default async function SystemPage() {
  await requireAdmin();
  const [status, activity] = await Promise.all([
    getSystemStatus(),
    db
      .select({ id: activityLog.id, action: activityLog.action, createdAt: activityLog.createdAt, name: user.name })
      .from(activityLog)
      .leftJoin(user, eq(user.id, activityLog.userId))
      .orderBy(desc(activityLog.createdAt))
      .limit(200),
  ]);
  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle><h2>What&apos;s set up</h2></CardTitle>
          <CardDescription>Only you can see this page, because yours was the first account.</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="flex flex-col gap-4">
            {status.map((item) => (
              <li key={item.name} className="flex flex-wrap items-center justify-between gap-3">
                <span>
                  {item.name}
                  {!item.ready && <span className="block text-muted-foreground">Needs {item.hint}</span>}
                </span>
                <Badge variant={item.ready ? "success" : "secondary"}>{item.ready ? "Ready" : "Not set up"}</Badge>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle><h2>What&apos;s happened</h2></CardTitle>
          <CardDescription>The latest 200 things people did. It never shows who drew whom.</CardDescription>
        </CardHeader>
        <CardContent>
          {activity.length === 0 ? (
            <p className="text-muted-foreground">Nothing yet. Start a group and it will show up here.</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {activity.map((row) => (
                <li key={row.id} className="flex flex-wrap justify-between gap-x-4">
                  <span className="wrap-anywhere">{row.name ?? "A deleted account"} {activityLabels[row.action as Activity] ?? row.action}</span>
                  <time className="text-muted-foreground">{formatMoment(row.createdAt)}</time>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </>
  );
}
