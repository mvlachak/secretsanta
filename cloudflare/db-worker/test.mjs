// Checks one environment's Worker and database end to end.
// Needs DATABASE_PROXY_URL and DATABASE_PROXY_TOKEN. Creates and drops one
// uniquely named table; touches nothing else.
import assert from "node:assert/strict";

const { DATABASE_PROXY_URL: url, DATABASE_PROXY_TOKEN: token } = process.env;
assert(url && token, "DATABASE_PROXY_URL and DATABASE_PROXY_TOKEN are required");

const call = async (path, body, auth = `Bearer ${token}`) => {
  const res = await fetch(new URL(path, url), {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(auth && { Authorization: auth }) },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15_000),
  });
  return { status: res.status, body: await res.json().catch(() => null) };
};
const check = async (name, fn) => {
  await fn();
  console.log(`  ok  ${name}`);
};

const table = `_connection_test_${Date.now()}`;
const one = { sql: "select 1" };

await check("no token is refused", async () =>
  assert.equal((await call("/query", one, null)).status, 401));
await check("wrong token is refused", async () =>
  assert.equal((await call("/query", one, "Bearer wrong")).status, 401));
await check("invalid query is rejected", async () =>
  assert.equal((await call("/query", { sql: "" })).status, 400));
await check("query with parameters works", async () =>
  assert.deepEqual((await call("/query", { sql: "select ?, ?", params: ["a", 2] })).body, { rows: [["a", 2]] }));

try {
  await check("create, write and read in a batch", async () => {
    const res = await call("/batch", {
      queries: [
        { sql: `create table ${table} (id integer primary key)` },
        { sql: `insert into ${table} values (?)`, params: [1] },
        { sql: `select id from ${table}` },
      ],
    });
    assert.equal(res.status, 200, JSON.stringify(res.body));
    assert.deepEqual(res.body.results[2].rows, [[1]]);
  });
  await check("changed rows are counted", async () => {
    const res = await call("/query", { sql: `update ${table} set id = 1 where id = 1`, method: "run" });
    assert.equal(res.body.changes, 1);
  });
  await check("a failed batch changes nothing", async () => {
    const res = await call("/batch", {
      queries: [
        { sql: `insert into ${table} values (2)` },
        { sql: `insert into ${table} values (1)` },
      ],
    });
    assert.equal(res.status, 500);
    assert.deepEqual((await call("/query", { sql: `select id from ${table}` })).body.rows, [[1]]);
  });
} finally {
  await call("/query", { sql: `drop table if exists ${table}` });
}
await check("test table is cleaned up", async () =>
  assert.deepEqual((await call("/query", { sql: "select name from sqlite_master where name = ?", params: [table] })).body.rows, []));
