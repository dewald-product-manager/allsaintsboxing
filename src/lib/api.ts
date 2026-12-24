// The Cloudflare Worker (worker/index.ts) answers these endpoints in production.
// During `next dev` there is no Worker, so submissions fail with a clear message.
export async function postJson<T = { ok: boolean }>(path: string, body: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error("We couldn't reach the server. Check your connection and try again.");
  }
  const data = await res.json().catch(() => null);
  if (!res.ok || !data?.ok) {
    throw new Error(data?.error ?? "Something went wrong on our side. Please try again, or contact us directly.");
  }
  return data as T;
}
