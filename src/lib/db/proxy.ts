// Talks to the Cloudflare Worker in front of the D1 database. Server only.

export type DatabaseResult = { rows: unknown[][]; changes?: number };

export async function callDatabase<T>(path: "/query" | "/batch", body: unknown): Promise<T> {
  const url = process.env.DATABASE_PROXY_URL;
  const token = process.env.DATABASE_PROXY_TOKEN;
  if (!url || !token) {
    throw new Error("Database not configured: set DATABASE_PROXY_URL and DATABASE_PROXY_TOKEN");
  }
  const response = await fetch(new URL(path, url), {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) {
    const detail = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new Error(`Database error (${response.status}): ${detail?.error ?? "no detail"}`);
  }
  return (await response.json()) as T;
}
