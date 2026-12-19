import { Character } from "@/components/pixel/character";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { LinkButton } from "@/components/link-button";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="flex flex-col items-center gap-5 px-4 pt-10 text-center">
        <Character seed="lost" className="w-20" />
        <h1 className="font-heading text-4xl">Nothing here but snow</h1>
        <p className="max-w-md text-muted-foreground">
          This page doesn&apos;t exist, or it belongs to a group you&apos;re not in. If you followed an invite link, ask the organiser for a new one.
        </p>
        <LinkButton href="/groups">Go to my groups</LinkButton>
      </main>
      <SiteFooter />
    </>
  );
}
