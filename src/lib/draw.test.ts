import assert from "node:assert/strict";
import { test } from "node:test";
import { drawMatches, type Pair } from "./draw.ts";

const people = (n: number) => Array.from({ length: n }, (_, i) => `p${i}`);

function assertValid(names: string[], couples: Pair[], result: Pair[] | null) {
  assert(result, "expected a draw");
  assert.deepEqual(result.map(([g]) => g).sort(), [...names].sort());
  assert.deepEqual(result.map(([, r]) => r).sort(), [...names].sort());
  for (const [giver, receiver] of result) {
    assert.notEqual(giver, receiver);
    for (const [a, b] of couples) {
      assert(!(giver === a && receiver === b) && !(giver === b && receiver === a));
    }
  }
}

test("everyone gives once, receives once, and never to themselves", () => {
  for (const n of [3, 4, 5, 10, 60]) {
    for (let i = 0; i < 200; i++) assertValid(people(n), [], drawMatches(people(n), []));
  }
});

test("couples never draw each other, in either direction", () => {
  const couples: Pair[] = [["p0", "p1"], ["p3", "p2"]];
  for (let i = 0; i < 1000; i++) assertValid(people(4), couples, drawMatches(people(4), couples));
});

test("three people with a couple is impossible", () => {
  assert.equal(drawMatches(people(3), [["p0", "p1"]]), null);
});

test("finds the few valid draws in a heavily restricted group", () => {
  // 12 people on a ring who may only give to a neighbour.
  const names = people(12);
  const couples: Pair[] = [];
  for (let a = 0; a < 12; a++)
    for (let b = a + 1; b < 12; b++) if (b - a !== 1 && b - a !== 11) couples.push([names[a], names[b]]);
  for (let i = 0; i < 20; i++) assertValid(names, couples, drawMatches(names, couples));
});

test("every valid draw is about equally likely", () => {
  const counts = new Map<string, number>();
  for (let i = 0; i < 9000; i++) {
    const k = drawMatches(people(4), [])!.map(([, r]) => r).join();
    counts.set(k, (counts.get(k) ?? 0) + 1);
  }
  assert.equal(counts.size, 9);
  for (const n of counts.values()) assert(n > 800 && n < 1200, `count ${n}`);
});
