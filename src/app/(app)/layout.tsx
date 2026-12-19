import { SignOutButton } from "@/components/sign-out-button";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { requireUser } from "@/lib/auth-guards";
import { LinkButton } from "@/components/link-button";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  await requireUser();
  return (
    <>
      <SiteHeader href="/groups">
        <LinkButton variant="ghost" size="sm" href="/groups">My groups</LinkButton>
        <LinkButton variant="ghost" size="sm" href="/settings">Settings</LinkButton>
        <SignOutButton />
      </SiteHeader>
      <main className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-4 pt-4">{children}</main>
      <SiteFooter />
    </>
  );
}
