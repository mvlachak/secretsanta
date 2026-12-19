import { NothingHere } from "@/components/nothing-here";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="px-4"><NothingHere /></main>
      <SiteFooter />
    </>
  );
}
