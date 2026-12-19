import Link from "next/link";
import { Village } from "@/components/pixel/village";

export function SiteFooter() {
  return (
    <footer className="mt-auto pt-12">
      <Village className="block h-24 w-full sm:h-32" />
      <nav className="flex flex-wrap justify-center gap-x-6 gap-y-2 bg-card px-4 py-5">
        <Link href="/" className="underline underline-offset-4">Home</Link>
        <Link href="/privacy" className="underline underline-offset-4">Privacy</Link>
        <Link href="/terms" className="underline underline-offset-4">Terms</Link>
      </nav>
    </footer>
  );
}
