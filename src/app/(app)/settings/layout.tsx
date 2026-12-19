import { SettingsNav } from "@/components/settings/settings-nav";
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
        <SettingsNav links={links} />
      </div>
      {children}
    </>
  );
}
