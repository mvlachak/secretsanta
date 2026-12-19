import { randomInt } from "node:crypto";

export type Pair = readonly [string, string];

function shuffle<T>(items: readonly T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * Gives everyone one other person to buy for. Couples never get each other.
 * Returns [giver, receiver] pairs, or null when the couples make it impossible.
 */
export function drawMatches(people: readonly string[], couples: readonly Pair[]): Pair[] | null {
  const key = (a: string, b: string) => `${a}|${b}`;
  const blocked = new Set(couples.flatMap(([a, b]) => [key(a, b), key(b, a)]));
  const allowed = (giver: string, receiver: string) =>
    giver !== receiver && !blocked.has(key(giver, receiver));

  // Shuffling until it fits makes every valid draw equally likely.
  for (let attempt = 0; attempt < 500; attempt++) {
    const receivers = shuffle(people);
    if (people.every((giver, i) => allowed(giver, receivers[i]))) {
      return people.map((giver, i) => [giver, receivers[i]] as const);
    }
  }

  // Heavily restricted group: search properly, so a possible draw is always
  // found and an impossible one is always recognised.
  const giverOf = new Map<string, string>();
  const place = (giver: string, tried: Set<string>): boolean => {
    for (const receiver of shuffle(people)) {
      if (!allowed(giver, receiver) || tried.has(receiver)) continue;
      tried.add(receiver);
      const current = giverOf.get(receiver);
      if (current === undefined || place(current, tried)) {
        giverOf.set(receiver, giver);
        return true;
      }
    }
    return false;
  };
  for (const giver of shuffle(people)) {
    if (!place(giver, new Set())) return null;
  }
  return [...giverOf].map(([receiver, giver]) => [giver, receiver] as const);
}
