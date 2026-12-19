import assert from "node:assert/strict";
import { test } from "node:test";
import { safeNext } from "./safe-next.ts";

test("after signing in, people only go to pages inside the app", () => {
  assert.equal(safeNext("/join/a-B_9"), "/join/a-B_9");
  for (const bad of ["//evil.example", "/\\evil.example", "https://evil.example", undefined, ["/groups/new"]])
    assert.equal(safeNext(bad), "/groups");
});
