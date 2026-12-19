import Link from "next/link";
import { requireUser } from "@/lib/auth-guards";

export default async function SettingsLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const links = [
    ["/settings", "Profile"],
    ["/settings/security", "Security"],
    ["/settings/account", "Account"],
    ...(user.role === "admin" ? [["/settings/system", "System"]] : []),
  ];
  return (
    <>
      <div className="flex flex-col gap-4">
        <h1 className="font-heading text-4xl">Settings</h1>
        <nav className="flex flex-wrap gap-x-6 gap-y-2 font-heading text-xl" aria-label="Settings">
          {links.map(([href, label]) => (
            <Link key={href} href={href} className="text-highlight underline underline-offset-4">{label}</Link>
          ))}
        </nav>
      </div>
      {children}
    </>
  );
}
