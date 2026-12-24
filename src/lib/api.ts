// The Cloudflare Worker (worker/index.ts) answers these endpoints in production.
// During `next dev` there is no Worker, so submissions fail with a clear message.
// On GitHub Pages (static files only) the forms post to the Worker deployed on Cloudflare: NEXT_PUBLIC_API_URL is its
// address. A static build without one says plainly that online forms aren't on, instead of failing obscurely.
const API = process.env.NEXT_PUBLIC_API_URL ?? "";
const NO_API = process.env.NEXT_PUBLIC_STATIC_HOST === "1" && !API;

export async function postJson<T = { ok: boolean }>(path: string, body: unknown): Promise<T> {
  if (NO_API) throw new Error("Online forms aren't switched on yet. Please call or WhatsApp the gym instead.");
  let res: Response;
  try {
    res = await fetch(API + path, {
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
