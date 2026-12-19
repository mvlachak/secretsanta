"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function SettingsNav({ links }: { links: string[][] }) {
  const pathname = usePathname();
  return (
    <nav className="flex flex-wrap gap-x-6 gap-y-2 font-heading text-xl" aria-label="Settings">
      {links.map(([href, label]) => (
        <Link
          key={href}
          href={href}
          aria-current={pathname === href ? "page" : undefined}
          className="text-highlight underline underline-offset-4 aria-[current=page]:text-foreground aria-[current=page]:no-underline"
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
