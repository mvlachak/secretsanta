// Gives the app on Vercel access to one D1 database over HTTPS.
// Every request needs the bearer token stored in the DB_TOKEN secret.
//
// POST /query  { sql, params }                -> { rows }
// POST /query  { sql, params, method: "run" } -> { rows: [], changes }
// POST /batch  { queries: [{ sql, params }] } -> { results: [{ rows, changes }] }
//
// A batch is one transaction: if any statement fails, none of them apply.
// Rows are arrays of column values, the shape Drizzle's sqlite-proxy expects.

const MAX_BATCH = 100;

const json = (body, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

async function isAuthorized(request, expected) {
  if (!expected) return false;
  const given = request.headers.get("Authorization") ?? "";
  // Hash both sides so the comparison is constant-time and equal-length.
  const digest = (text) =>
    crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  const [a, b] = await Promise.all([
    digest(given),
    digest(`Bearer ${expected}`),
  ]);
  return crypto.subtle.timingSafeEqual(a, b);
}

const isQuery = (q) =>
  typeof q?.sql === "string" &&
  q.sql.trim() !== "" &&
  (q.params === undefined || Array.isArray(q.params));

const prepare = (db, { sql, params = [] }) => db.prepare(sql).bind(...params);

export default {
  async fetch(request, env) {
    if (!(await isAuthorized(request, env.DB_TOKEN))) {
      return json({ error: "Unauthorized" }, 401);
    }
    if (request.method !== "POST") {
      return json({ error: "Method not allowed" }, 405);
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return json({ error: "Body must be JSON" }, 400);
    }

    const { pathname } = new URL(request.url);
    try {
      if (pathname === "/query") {
        if (!isQuery(body)) return json({ error: "Invalid query" }, 400);
        if (body.method === "run") {
          const { meta } = await prepare(env.DB, body).run();
          return json({ rows: [], changes: meta.changes });
        }
        return json({ rows: await prepare(env.DB, body).raw() });
      }

      if (pathname === "/batch") {
        const queries = body?.queries;
        if (
          !Array.isArray(queries) ||
          queries.length === 0 ||
          queries.length > MAX_BATCH ||
          !queries.every(isQuery)
        ) {
          return json({ error: "Invalid batch" }, 400);
        }
        const results = await env.DB.batch(
          queries.map((q) => prepare(env.DB, q)),
        );
        return json({
          results: results.map((r) => ({
            rows: (r.results ?? []).map((row) => Object.values(row)),
            changes: r.meta.changes,
          })),
        });
      }
    } catch (error) {
      return json({ error: String(error?.message ?? error) }, 500);
    }

    return json({ error: "Not found" }, 404);
  },
};
