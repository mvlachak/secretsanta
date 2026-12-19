import { legal } from "@/lib/legal";

/** Deliberately clashes with the design, so an unfilled detail can't be missed. */
export function LegalDetail({ field }: { field: "entity" | "contactEmail" | "jurisdiction" }) {
  const value = legal[field];
  if (value) return field === "contactEmail" ? <a href={`mailto:${value}`}>{value}</a> : <>{value}</>;
  return (
    <mark className="bg-yellow-200 px-1 text-black">
      Needs your details: set <code>{field}</code> in <code>src/lib/legal.ts</code>
    </mark>
  );
}
