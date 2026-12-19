import type { Metadata } from "next";
import { Character } from "@/components/pixel/character";
import { Gift } from "@/components/pixel/gift";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getSession } from "@/lib/auth-guards";
import { appUrl } from "@/lib/env";
import { site } from "@/lib/site";
import { LinkButton } from "@/components/link-button";

export const metadata: Metadata = {
  title: { absolute: `${site.name}: draw names with family, friends or your team` },
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
};

const steps = [
  { title: "1. Share a link", text: "Start a group, set a budget and a date, and send the link. People join on their phone." },
  { title: "2. Write wish lists", text: "Everyone adds what they'd like. You can see who's ready, not what they wrote." },
  { title: "3. Draw names", text: "Everyone gets a gift box to open, with one name inside. Couples can be kept apart." },
];

const crowd = ["maple", "cocoa", "ember", "frost", "holly"];

export default async function HomePage() {
  const signedIn = Boolean(await getSession());
  return (
    <>
      <SiteHeader>
        <LinkButton variant="ghost" href={signedIn ? "/groups" : "/sign-in"}>
          {signedIn ? "My groups" : "Sign in"}
        </LinkButton>
      </SiteHeader>
      <main className="mx-auto flex w-full max-w-4xl flex-col items-center gap-14 px-4 pt-8">
        <section className="flex flex-col items-center gap-6 text-center">
          <Gift className="w-28 animate-bob" />
          <h1 className="max-w-2xl font-heading text-4xl leading-tight text-balance sm:text-6xl">
            Secret Santa, and the secret stays secret
          </h1>
          <p className="max-w-xl text-lg text-balance text-muted-foreground">
            Draw names with your family, friends or team. Everyone sees their own match and nobody
            else&apos;s, not even the person who organised it. It&apos;s free.
          </p>
          <LinkButton size="lg" href={signedIn ? "/groups/new" : "/sign-up?next=/groups/new"}>
            Start a group
          </LinkButton>
          <div className="flex items-end gap-3 sm:gap-6" aria-hidden>
            {crowd.map((seed, i) => (
              <Character key={seed} seed={seed} hasPresent={i % 2 === 0} className="w-12 sm:w-16" />
            ))}
          </div>
        </section>
        <section className="grid w-full gap-5 sm:grid-cols-3" aria-label="How it works">
          {steps.map((step) => (
            <Card key={step.title}>
              <CardHeader>
                <CardTitle><h2>{step.title}</h2></CardTitle>
                <CardDescription>{step.text}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </section>
      </main>
      <SiteFooter />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: site.name,
            url: appUrl,
            description: site.description,
          }),
        }}
      />
    </>
  );
}
