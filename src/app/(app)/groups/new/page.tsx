import type { Metadata } from "next";
import { ActionForm } from "@/components/action-form";
import { GroupFields } from "@/components/group-fields";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { createGroup } from "../actions";

export const metadata: Metadata = { title: "Start a group" };

export default function NewGroupPage() {
  return (
    <Card className="w-full max-w-xl self-center">
      <CardHeader>
        <CardTitle><h1>Start a group</h1></CardTitle>
        <CardDescription>You&apos;ll be the organiser. Next, you get a link to share.</CardDescription>
      </CardHeader>
      <CardContent>
        <ActionForm action={createGroup} submit="Start the group" pendingLabel="Starting…">
          <GroupFields />
        </ActionForm>
      </CardContent>
    </Card>
  );
}
