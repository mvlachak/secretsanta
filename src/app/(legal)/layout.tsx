import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Card, CardContent } from "@/components/ui/card";

export default function LegalLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl px-4 pt-4">
        <Card>
          <CardContent className="flex flex-col gap-4 [&_a]:text-highlight [&_a]:underline [&_h1]:font-heading [&_h1]:text-4xl [&_h2]:mt-4 [&_h2]:font-heading [&_h2]:text-2xl [&_ul]:list-[square] [&_ul]:pl-5">
            {children}
          </CardContent>
        </Card>
      </main>
      <SiteFooter />
    </>
  );
}
