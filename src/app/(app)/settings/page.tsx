import type { Metadata } from "next";
import { ProfileForm } from "@/components/settings/profile-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requireUser } from "@/lib/auth-guards";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage() {
  const user = await requireUser();
  return (
    <Card>
      <CardHeader>
        <CardTitle><h2>Profile</h2></CardTitle>
        <CardDescription>This is the name your groups see.</CardDescription>
      </CardHeader>
      <CardContent><ProfileForm name={user.name} /></CardContent>
    </Card>
  );
}
