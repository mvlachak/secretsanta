"use client";

import { signOutDevice, signOutOtherDevices } from "@/app/(app)/settings/actions";
import { ConfirmAction } from "@/components/confirm-action";
import { Badge } from "@/components/ui/badge";

type Device = { id: string; name: string; detail: string; isCurrent: boolean };

export function Devices({ devices }: { devices: Device[] }) {
  return (
    <div className="flex flex-col gap-6">
      <ul className="flex flex-col gap-4">
        {devices.map((device) => (
          <li key={device.id} className="flex flex-wrap items-center justify-between gap-3 border-b-3 border-muted pb-4">
            <div>
              <p>{device.name}</p>
              <p className="text-muted-foreground">{device.detail}</p>
            </div>
            {device.isCurrent ? (
              <Badge variant="success">This device</Badge>
            ) : (
              <ConfirmAction
                label="Sign out"
                ariaLabel={`Sign out ${device.name}`}
                size="sm"
                title="Sign out this device?"
                description={`${device.name} will need to sign in again.`}
                confirm="Sign it out"
                action={signOutDevice.bind(null, device.id)}
              />
            )}
          </li>
        ))}
      </ul>
      {devices.length > 1 && (
        <div>
          <ConfirmAction
            label="Sign out everywhere else"
            title="Sign out everywhere else?"
            description="Every device except this one will need to sign in again."
            confirm="Sign them out"
            action={signOutOtherDevices}
          />
        </div>
      )}
    </div>
  );
}
