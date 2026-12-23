import assert from "node:assert/strict";
import { test } from "node:test";
import { cleanName, isListedAdmin } from "./account-rules.ts";

test("only a verified address on the list becomes an admin", () => {
  const list = "owner@example.com, Second@Example.com";
  assert.equal(isListedAdmin({ email: "Owner@example.com", emailVerified: true }, list), true);
  assert.equal(isListedAdmin({ email: "second@example.com", emailVerified: true }, list), true);
  assert.equal(isListedAdmin({ email: "owner@example.com", emailVerified: false }, list), false);
  assert.equal(isListedAdmin({ email: "stranger@example.com", emailVerified: true }, list), false);
  assert.equal(isListedAdmin({ email: "owner@example.com", emailVerified: true }), false);
  assert.equal(isListedAdmin({ email: "", emailVerified: true }, " , "), false);
});

test("names are trimmed and kept short", () => {
  assert.equal(cleanName("  Maria "), "Maria");
  assert.equal([...cleanName("🎁".repeat(80))].length, 50);
  assert.equal(cleanName("   "), "Someone");
});
