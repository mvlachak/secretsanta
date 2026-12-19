import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main className="flex w-full justify-center px-4 pt-6">{children}</main>
      <SiteFooter />
    </>
  );
}
