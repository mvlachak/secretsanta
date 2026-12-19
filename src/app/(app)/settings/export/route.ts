import { requireUser } from "@/lib/auth-guards";
import { getMembership, getMyGroups, getMyMatch, getWishes } from "@/lib/groups";

export async function GET() {
  const user = await requireUser();
  const groups = await Promise.all(
    (await getMyGroups(user.id)).map(async (group) => {
      const [membership, match] = await Promise.all([getMembership(group.id, user.id), getMyMatch(group.id, user.id)]);
      return {
        name: group.name,
        exchangeDate: group.exchangeDate,
        youOrganise: group.organiserId === user.id,
        yourWishes: membership ? (await getWishes(membership.memberId)).map(({ text, url }) => ({ text, url })) : [],
        // A sealed gift stays sealed, so a download can't spoil it.
        youAreBuyingFor: match?.openedAt ? match.name : undefined,
      };
    }),
  );
  const data = {
    exportedAt: new Date().toISOString(),
    account: { name: user.name, email: user.email, createdAt: user.createdAt },
    groups,
  };
  return new Response(JSON.stringify(data, null, 2), {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": 'attachment; filename="secret-santa-data.json"',
      "Cache-Control": "no-store",
    },
  });
}
