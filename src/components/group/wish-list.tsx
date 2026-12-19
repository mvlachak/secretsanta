"use client";

import { useState } from "react";
import { addWish, removeWish, updateWish } from "@/app/(app)/groups/actions";
import { ActionForm } from "@/components/action-form";
import { ConfirmAction } from "@/components/confirm-action";
import { WishText, type Wish } from "@/components/group/wish-text";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

function WishFields({ id, wish }: { id: string; wish?: Wish }) {
  return (
    <>
      <Field>
        <FieldLabel htmlFor={`${id}-text`}>{wish ? "Wish" : "Add a wish"}</FieldLabel>
        <Input id={`${id}-text`} name="text" defaultValue={wish?.text} autoFocus={Boolean(wish)} placeholder="Wool socks, size 42" required maxLength={200} />
      </Field>
      <Field>
        <FieldLabel htmlFor={`${id}-url`}>Link (optional)</FieldLabel>
        <Input id={`${id}-url`} name="url" type="url" inputMode="url" defaultValue={wish?.url ?? ""} placeholder="https://" />
      </Field>
    </>
  );
}

export function WishList({ groupId, wishes }: { groupId: string; wishes: Wish[] }) {
  const [editing, setEditing] = useState<string>();
  return (
    <div className="flex flex-col gap-6">
      {wishes.length === 0 ? (
        <p className="text-muted-foreground">Nothing on your list yet. Give your Santa a hint.</p>
      ) : (
        <ul className="flex flex-col gap-4">
          {wishes.map((wish) => (
            <li key={wish.id} className="border-b-3 border-muted pb-4">
              {editing === wish.id ? (
                <ActionForm
                  action={updateWish.bind(null, groupId, wish.id)}
                  submit="Save wish"
                  onSuccess={() => setEditing(undefined)}
                  extra={<Button variant="outline" onClick={() => setEditing(undefined)}>Cancel</Button>}
                >
                  <WishFields id={wish.id} wish={wish} />
                </ActionForm>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <WishText wish={wish} />
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" aria-label={`Edit ${wish.text}`} onClick={() => setEditing(wish.id)}>Edit</Button>
                    <ConfirmAction
                      label="Remove"
                      ariaLabel={`Remove ${wish.text}`}
                      size="sm"
                      title="Remove this wish?"
                      description={`"${wish.text}" comes off your list.`}
                      confirm="Remove wish"
                      action={removeWish.bind(null, groupId, wish.id)}
                    />
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      <ActionForm action={addWish.bind(null, groupId)} submit="Add wish" variant="secondary" resetOnSuccess>
        <WishFields id="new" />
      </ActionForm>
    </div>
  );
}
