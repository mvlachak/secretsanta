import Link from "next/link";
import { Gift } from "@/components/pixel/gift";

export function SiteHeader({ href = "/", children }: { href?: string; children?: React.ReactNode }) {
  return (
    <header className="mx-auto flex w-full max-w-4xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-4">
      <Link href={href} className="flex items-center gap-2 font-heading text-2xl">
        <Gift className="w-8" />
        Secret Santa
      </Link>
      <nav className="flex flex-wrap items-center gap-x-2 gap-y-2">{children}</nav>
    </header>
  );
}
