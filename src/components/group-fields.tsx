import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export function GroupFields({
  name,
  budget,
  exchangeDate,
}: {
  name?: string;
  budget?: string | null;
  exchangeDate?: string | null;
}) {
  return (
    <>
      <Field>
        <FieldLabel htmlFor="name">Group name</FieldLabel>
        <Input id="name" name="name" defaultValue={name} placeholder="Family Christmas" required maxLength={60} />
      </Field>
      <Field>
        <FieldLabel htmlFor="budget">Budget</FieldLabel>
        <Input id="budget" name="budget" defaultValue={budget ?? ""} placeholder="About 20" maxLength={40} />
        <FieldDescription>Optional. Include the currency.</FieldDescription>
      </Field>
      <Field>
        <FieldLabel htmlFor="exchangeDate">Gift exchange date</FieldLabel>
        <Input id="exchangeDate" name="exchangeDate" type="date" defaultValue={exchangeDate ?? ""} />
        <FieldDescription>Optional.</FieldDescription>
      </Field>
    </>
  );
}
