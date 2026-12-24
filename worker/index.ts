// Cloudflare Worker: serves the static site from ./out and handles the three form endpoints.
// Prices are always recomputed here from the shared catalog; the browser's totals are never trusted.
import { rangeBySlug } from "../src/data/apparel";
import { productBySlug, shipping, type ShippingId } from "../src/data/products";
import { plans, site } from "../src/data/site";

interface RateLimiter {
  limit(opts: { key: string }): Promise<{ success: boolean }>;
}
interface Env {
  ASSETS: { fetch(req: Request): Promise<Response> };
  FORM_LIMITER?: RateLimiter;
  RESEND_API_KEY?: string;
  RESEND_FROM_EMAIL?: string; // e.g. "All Saints Boxing <website@allsaintsboxing.co.za>"
  CONTACT_TO_EMAIL?: string; // where applications, orders and messages go
  EFT_DETAILS?: string; // bank details for EFT orders, one item per line
  // Other sites allowed to post the forms here, comma-separated, e.g. "https://<user>.github.io" when the pages are
  // served by GitHub Pages and only the forms run on this Worker.
  ALLOWED_ORIGINS?: string;
}

const MAX_BODY = 600_000; // the drawn signature is a PNG data URL, so allow room for it
const RESEND_URL = "https://api.resend.com/emails";

// ---------- Headers ----------
const SECURITY_HEADERS: Record<string, string> = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
  "Cross-Origin-Opener-Policy": "same-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
  // Next's static export ships inline bootstrap scripts, hence 'unsafe-inline' for scripts.
  "Content-Security-Policy": [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'self'",
    "frame-src 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "object-src 'none'",
    "upgrade-insecure-requests",
  ].join("; "),
};

function secure(res: Response) {
  const headers = new Headers(res.headers);
  for (const [k, v] of Object.entries(SECURITY_HEADERS)) headers.set(k, v);
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
}

const json = (status: number, body: unknown) =>
  secure(
    new Response(JSON.stringify(body), {
      status,
      headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" },
    }),
  );

// ---------- Helpers ----------
const esc = (v: unknown) =>
  String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const str = (v: unknown, max = 500) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) && v.length <= 160;
const zar = (n: number) => "R" + n.toLocaleString("en-ZA").replace(/[\s,]/g, " ");

function table(rows: [string, unknown][]) {
  return `<table cellpadding="6" style="border-collapse:collapse;font:14px/1.5 Arial,sans-serif">${rows
    .filter(([, v]) => v !== undefined && v !== "")
    .map(
      ([k, v]) =>
        `<tr><td style="color:#666;vertical-align:top;padding-right:18px">${esc(k)}</td><td style="white-space:pre-wrap">${esc(
          Array.isArray(v) ? v.join(", ") : v,
        )}</td></tr>`,
    )
    .join("")}</table>`;
}

function reference(prefix: string) {
  const d = new Date();
  const date = `${String(d.getUTCFullYear()).slice(2)}${String(d.getUTCMonth() + 1).padStart(2, "0")}${String(d.getUTCDate()).padStart(2, "0")}`;
  const rand = crypto.getRandomValues(new Uint32Array(1))[0].toString(36).toUpperCase().slice(0, 4).padStart(4, "0");
  return `${prefix}-${date}-${rand}`;
}

type Mail = {
  to: string[];
  subject: string;
  html: string;
  replyTo?: string;
  attachments?: { filename: string; content: string }[];
};

async function send(env: Env, mail: Mail) {
  if (!env.RESEND_API_KEY || !env.RESEND_FROM_EMAIL) throw new Error("Email is not configured");
  const res = await fetch(RESEND_URL, {
    method: "POST",
    headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, "content-type": "application/json" },
    body: JSON.stringify({
      from: env.RESEND_FROM_EMAIL,
      to: mail.to,
      subject: mail.subject,
      html: mail.html,
      ...(mail.replyTo && { reply_to: mail.replyTo }),
      ...(mail.attachments && { attachments: mail.attachments }),
    }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`);
}

async function readBody(req: Request): Promise<Record<string, unknown> | null> {
  if (!req.headers.get("content-type")?.includes("application/json")) return null;
  const len = Number(req.headers.get("content-length") ?? 0);
  if (len > MAX_BODY) return null;
  const text = await req.text();
  if (text.length > MAX_BODY) return null;
  try {
    const data = JSON.parse(text);
    return data && typeof data === "object" && !Array.isArray(data) ? data : null;
  } catch {
    return null;
  }
}

const wrap = (title: string, body: string) =>
  `<div style="font:15px/1.6 Arial,sans-serif;color:#111;max-width:640px"><h2 style="margin:0 0 16px">${esc(title)}</h2>${body}</div>`;

// ---------- Handlers ----------
async function handleContact(data: Record<string, unknown>, env: Env) {
  const name = str(data.name, 120);
  const email = str(data.email, 160);
  const message = str(data.message, 3000);
  const topic = str(data.topic, 40);
  if (!name || !isEmail(email) || message.length < 2) return json(400, { ok: false, error: "Please add your name, a valid email and a message." });
  await send(env, {
    to: [env.CONTACT_TO_EMAIL!],
    replyTo: email,
    subject: `Website message from ${name}${topic ? ` (${topic})` : ""}`,
    html: wrap("New message", table([["Name", name], ["Email", email], ["Phone", str(data.phone, 30)], ["About", topic], ["Message", message]])),
  });
  return json(200, { ok: true });
}

const REQUIRED_APPLY = [
  "fullName", "idNumber", "dob", "phone", "email", "address", "emergencyName", "emergencyPhone",
  "plan", "startDate", "experience", "why", "healthConfirm",
  "agreeMembership", "agreeIndemnity", "agreeConduct", "agreePremises", "agreePrivacy",
  "mediaConsent", "payment", "signedName",
];

async function handleApply(data: Record<string, unknown>, env: Env) {
  const missing = REQUIRED_APPLY.filter((k) => !str(data[k]));
  const minor = data.minor === true;
  if (minor) missing.push(...["guardianName", "guardianId", "guardianRelationship", "guardianPhone", "guardianConsent"].filter((k) => !str(data[k])));
  const email = str(data.email, 160);
  if (missing.length || !isEmail(email)) return json(400, { ok: false, error: "Some required details are missing. Go back and check each step." });
  const plan = plans.find((p) => p.id === data.plan);
  if (!plan) return json(400, { ok: false, error: "Please choose a membership plan." });

  const signature = str(data.signature, MAX_BODY);
  const sigMatch = /^data:image\/png;base64,([A-Za-z0-9+/=]+)$/.exec(signature);
  const ref = reference("APP");
  const signedAt = new Date().toISOString();
  const g = (k: string, max = 2000) => str(data[k], max);
  const goals = Array.isArray(data.goals) ? data.goals.map((x) => str(x, 60)) : g("goals", 200);
  const parq = [1, 2, 3, 4, 5, 6].map((i) => g(`parq${i}`, 3));

  const html = wrap(
    `Membership application ${ref}`,
    `<p><b>${esc(g("fullName"))}</b> applied for <b>${esc(plan.name)}</b> (${zar(plan.price)} a month, ${plan.perWeek} classes a week).${
      parq.includes("Yes") ? ' <b style="color:#b3121b">Answered YES to a health question.</b>' : ""
    }${minor ? " <b>Under 18: guardian consent given.</b>" : ""}</p>` +
      "<h3>Member</h3>" +
      table([
        ["Full name", g("fullName")], ["ID / passport", g("idNumber")], ["Date of birth", g("dob")], ["Cellphone", g("phone")],
        ["Email", email], ["Address", g("address")], ["Emergency contact", `${g("emergencyName")}, ${g("emergencyPhone")}`],
      ]) +
      "<h3>Training</h3>" +
      table([
        ["Plan", `${plan.name}, ${zar(plan.price)}`], ["Start date", g("startDate")], ["Private coaching", g("privateInterest")],
        ["Experience", g("experience")], ["Goals", goals], ["Why boxing, why now", g("why")], ["Heard about us", g("referral")],
      ]) +
      "<h3>Health</h3>" +
      table([
        ...parq.map((a, i) => [`Health question ${i + 1}`, a] as [string, string]),
        ["Medical aid", g("medicalAid")], ["Membership no.", g("medicalAidNumber")], ["Principal member", g("principalMember")],
        ["Doctor", g("doctor")], ["Conditions", g("conditions")], ["Allergies", g("allergies")], ["Medication", g("medication")],
        ["Injuries / operations", g("injuries")],
      ]) +
      (minor
        ? "<h3>Parent or guardian</h3>" +
          table([
            ["Name", g("guardianName")], ["ID", g("guardianId")], ["Relationship", g("guardianRelationship")],
            ["Cellphone", g("guardianPhone")], ["Email", g("guardianEmail")], ["Consent", "Given"],
          ])
        : "") +
      "<h3>Agreements</h3>" +
      table([
        ["Membership agreement", "Accepted"], ["Indemnity", "Accepted"], ["Code of conduct", "Accepted"],
        ["Premises disclaimer", "Accepted"], ["POPIA consent", "Given"], ["Photos and video", g("mediaConsent")],
        ["Monthly payment", g("payment")], ["Signed (typed name)", g("signedName")], ["Signed at (UTC)", signedAt],
        ["Drawn signature", sigMatch ? "Attached" : "Not drawn"],
      ]),
  );

  await send(env, {
    to: [env.CONTACT_TO_EMAIL!],
    replyTo: email,
    subject: `Application: ${g("fullName", 120)} (${plan.name})${minor ? " [under 18]" : ""}`,
    html,
    ...(sigMatch && { attachments: [{ filename: `${ref}-signature.png`, content: sigMatch[1] }] }),
  });

  // The applicant's copy leaves out ID, health and guardian details.
  await send(env, {
    to: [email],
    subject: "We've received your application",
    html: wrap(
      "Thanks for applying",
      `<p>Hi ${esc(g("fullName", 120).split(" ")[0])},</p>
       <p>Your application to train at ${esc(site.name)} has been received (reference ${ref}). A coach will read it and contact you to arrange your first session. Nothing is charged until you're accepted.</p>` +
        table([["Plan", `${plan.name}, ${zar(plan.price)} a month`], ["Preferred start", g("startDate")], ["Monthly payment", g("payment")]]) +
        `<p>The membership terms you accepted are at ${esc(site.url)}/terms/.</p>`,
    ),
  }).catch(() => {}); // the gym's copy is the one that matters; don't fail the request over this

  return json(200, { ok: true, ref });
}

async function handleOrder(data: Record<string, unknown>, env: Env) {
  const name = str(data.name, 120);
  const email = str(data.email, 160);
  const phone = str(data.phone, 30);
  const method = str(data.shipping, 20) as ShippingId;
  if (!name || !isEmail(email) || !phone || !(method in shipping) || data.consent !== "yes") {
    return json(400, { ok: false, error: "Please complete your details and accept the privacy terms." });
  }
  const items = Array.isArray(data.items) ? data.items.slice(0, 40) : [];
  const lines: { name: string; variant?: string; qty: number; total: number }[] = [];
  for (const raw of items) {
    if (!raw || typeof raw !== "object") continue;
    const it = raw as Record<string, unknown>;
    const product = productBySlug(str(it.slug, 80));
    const qty = Math.floor(Number(it.qty));
    if (!product || !(qty >= 1 && qty <= 20)) return json(400, { ok: false, error: "Your cart has an item we couldn't find. Please refresh and try again." });
    const variant = product.variants?.find((v) => v.id === it.variant);
    if (product.variants && !variant) return json(400, { ok: false, error: `Please choose a ${product.variantLabel?.toLowerCase()} for ${product.name}.` });
    lines.push({ name: product.name, variant: variant?.label, qty, total: product.price * qty });
  }
  if (!lines.length) return json(400, { ok: false, error: "Your cart is empty." });

  const address =
    method === "courier" ? [str(data.street, 200), str(data.suburb, 80), str(data.city, 80), str(data.postalCode, 10)] : [];
  if (method === "courier" && address.some((a) => !a)) return json(400, { ok: false, error: "Please add your full delivery address." });
  const payment = method === "courier" || data.payment !== "on-collection" ? "EFT" : "Pay on collection";

  const subtotal = lines.reduce((n, l) => n + l.total, 0);
  const delivery = shipping[method].price;
  const total = subtotal + delivery;
  const ref = reference("ASB");

  const itemsTable = `<table cellpadding="6" style="border-collapse:collapse;font:14px/1.5 Arial,sans-serif">${lines
    .map((l) => `<tr><td>${esc(l.name)}${l.variant ? ` (${esc(l.variant)})` : ""}</td><td>× ${l.qty}</td><td style="text-align:right">${zar(l.total)}</td></tr>`)
    .join("")}<tr><td colspan="2">${esc(shipping[method].label)}</td><td style="text-align:right">${delivery ? zar(delivery) : "Free"}</td></tr><tr><td colspan="2"><b>Total</b></td><td style="text-align:right"><b>${zar(total)}</b></td></tr></table>`;

  await send(env, {
    to: [env.CONTACT_TO_EMAIL!],
    replyTo: email,
    subject: `Order ${ref}: ${zar(total)} (${payment})`,
    html: wrap(
      `Store order ${ref}`,
      itemsTable +
        "<h3>Customer</h3>" +
        table([["Name", name], ["Email", email], ["Cellphone", phone], ["Delivery", shipping[method].label], ["Address", address.join(", ")], ["Payment", payment], ["Notes", str(data.notes, 1000)]]),
    ),
  });

  const eft = env.EFT_DETAILS
    ? `<p>Please pay by EFT using <b>${ref}</b> as the reference:</p><p style="white-space:pre-line">${esc(env.EFT_DETAILS)}</p>`
    : `<p>We'll send our bank details shortly. Use <b>${ref}</b> as your payment reference.</p>`;
  await send(env, {
    to: [email],
    subject: `Your All Saints Boxing order ${ref}`,
    html: wrap(
      "Thanks for your order",
      `<p>Hi ${esc(name.split(" ")[0])}, here's your order summary.</p>` +
        itemsTable +
        (payment === "EFT" ? eft : "<p>Pay by card or cash when you collect at the gym. We'll message you when your order is ready.</p>"),
    ),
  }).catch(() => {});

  return json(200, { ok: true, ref });
}

// ---------- Audio ----------
/**
 * The theme song, answered in byte ranges whatever the asset store does with Range: Safari won't play media from a
 * server that can't send part of a file, and players ask for pieces when they seek. The files carry a content hash
 * in their names, so browsers may keep them for a year.
 */
async function audio(request: Request, env: Env): Promise<Response> {
  if (request.method !== "GET" && request.method !== "HEAD") return new Response(null, { status: 405, headers: { Allow: "GET, HEAD" } });
  const range = request.headers.get("range");
  const head = request.method === "HEAD";
  // With a range, the whole file is fetched and cut here; otherwise the request goes through as it came, so a
  // browser's revalidation still gets its 304.
  const res = await env.ASSETS.fetch(range ? new Request(request.url) : request);
  if (res.status !== 200) return secure(res);
  const headers = new Headers(res.headers);
  headers.set("Cache-Control", "public, max-age=31536000, immutable");
  headers.set("Accept-Ranges", "bytes");
  if (request.url.split("?")[0].endsWith(".webm")) headers.set("Content-Type", "audio/webm"); // the store says video/webm
  const m = range?.match(/^bytes=(\d*)-(\d*)$/);
  if (!m || (m[1] === "" && m[2] === "")) return secure(new Response(res.body, { status: 200, headers }));

  const body = await res.arrayBuffer();
  const size = body.byteLength;
  const start = m[1] === "" ? Math.max(0, size - Number(m[2])) : Number(m[1]);
  const end = m[1] === "" || m[2] === "" ? size - 1 : Math.min(Number(m[2]), size - 1);
  if (start > end || start >= size) {
    headers.delete("Content-Length");
    headers.set("Content-Range", `bytes */${size}`);
    return secure(new Response(null, { status: 416, headers }));
  }
  headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
  headers.set("Content-Length", String(end - start + 1));
  return secure(new Response(head ? null : body.slice(start, end + 1), { status: 206, headers }));
}

/** CORS headers for a form post: none for the site's own pages, the origin echoed back for an allowed other site
 *  (ALLOWED_ORIGINS), or null for anyone else. */
function corsFor(origin: string | null, url: URL, env: Env): Record<string, string> | null {
  if (!origin) return {};
  let host: string;
  try {
    host = new URL(origin).host;
  } catch {
    return null;
  }
  if (host === url.host) return {};
  const allowed = (env.ALLOWED_ORIGINS ?? "").split(",").map((o) => o.trim().replace(/\/$/, "")).filter(Boolean);
  return allowed.includes(origin) ? { "Access-Control-Allow-Origin": origin, Vary: "Origin" } : null;
}

const withHeaders = (res: Response, headers: Record<string, string>) => {
  for (const [k, v] of Object.entries(headers)) res.headers.set(k, v);
  return res;
};

const routes: Record<string, (data: Record<string, unknown>, env: Env) => Promise<Response>> = {
  "/api/contact": handleContact,
  "/api/apply": handleApply,
  "/api/order": handleOrder,
};

const OLD_THEMES: Record<string, string> = { "boxing-gloves": "gear", protection: "guards", equipment: "gear", supplements: "nutrition" };
const OLD_APPAREL = new Set(["all-saints-tee", "all-saints-hoodie", "training-shorts", "all-saints-cap"]);

/** Where an old store address lives now, or null when it hasn't moved. */
function movedTo(path: string): string | null {
  const m = path.match(/^\/store\/([^/]+)\/?(?:([^/]+)\/?)?$/);
  if (!m) return path.startsWith("/store") ? path : null;
  const [, cat, slug] = m;
  if (slug && OLD_APPAREL.has(slug)) return "/store/apparel/";
  if (!(cat in OLD_THEMES)) return path;
  if (!slug) return `/store/${OLD_THEMES[cat]}/`;
  const p = productBySlug(slug);
  return p ? `/store/${p.category}/${p.slug}/` : `/store/${OLD_THEMES[cat]}/`;
}

const worker = {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    // Old addresses land on the same page under its new one: the shop became the store, and its five categories
    // became four themes (a product keeps its slug, so it is found under whichever theme holds it now).
    // An apparel range that isn't out yet (its pages aren't built) sends visitors to the apparel that is, for now:
    // 302, so browsers don't keep the detour once the range is out.
    const held = url.pathname.match(/^\/store\/apparel\/([^/]+)/);
    if (held && rangeBySlug(held[1])?.live === false) return Response.redirect(new URL("/store/apparel/", url).toString(), 302);
    const moved = movedTo(url.pathname.replace(/^\/shop(?=\/|$)/, "/store"));
    if (moved && moved !== url.pathname) return Response.redirect(new URL(moved + url.search, url).toString(), 301);
    const handler = routes[url.pathname.replace(/\/$/, "")];

    if (handler) {
      const cors = corsFor(request.headers.get("origin"), url, env);
      if (!cors) return json(403, { ok: false, error: "Forbidden" });
      if (request.method === "OPTIONS") {
        return withHeaders(new Response(null, { status: 204 }), {
          ...cors,
          "Access-Control-Allow-Methods": "POST",
          "Access-Control-Allow-Headers": "content-type",
          "Access-Control-Max-Age": "86400",
        });
      }
      return withHeaders(await form(request, env, url, handler), cors);
    }

    if (url.pathname.startsWith("/api/")) return json(404, { ok: false, error: "Not found" });
    if (url.pathname.startsWith("/audio/")) return audio(request, env);
    return secure(await env.ASSETS.fetch(request));
  },
};

/** One form post, once its origin has been checked. */
async function form(request: Request, env: Env, url: URL, handler: (data: Record<string, unknown>, env: Env) => Promise<Response>): Promise<Response> {
  if (request.method !== "POST") return json(405, { ok: false, error: "Method not allowed" });
  const ip = request.headers.get("cf-connecting-ip") ?? "unknown";
  if (env.FORM_LIMITER && !(await env.FORM_LIMITER.limit({ key: ip })).success) {
    return json(429, { ok: false, error: "Too many attempts. Please wait a minute and try again." });
  }
  const data = await readBody(request);
  if (!data) return json(400, { ok: false, error: "We couldn't read that submission." });
  // Honeypot: bots fill the hidden "company" field. Pretend it worked.
  if (str(data.company)) return json(200, { ok: true, ref: "OK" });
  if (!env.CONTACT_TO_EMAIL) return json(503, { ok: false, error: "Online forms aren't switched on yet. Please contact the gym directly." });
  try {
    return await handler(data, env);
  } catch (err) {
    console.error(url.pathname, err);
    return json(502, { ok: false, error: "We couldn't send that just now. Please try again in a minute." });
  }
}

export default worker;
