import { createHash } from "node:crypto";
import { calendar, quotaStore, reserve } from "./daily-limit.js";
import { configured, deliver, isEmail, DeliveryUncertain } from "./gmail.js";

const maxBytes = 8192;
async function readBody(req) {
  if (Number(req.headers["content-length"]) > maxBytes) return null;
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > maxBytes) return null;
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString());
}

function validate(body) {
  if (!body || typeof body !== "object" || body.website) return null;
  const { name, email, mobile = "", project } = body;
  if (![name, email, mobile, project].every(v => typeof v === "string")) return null;
  if (!name.trim() || name.length > 100 || /[\x00-\x1f\x7f]/.test(name + email + mobile) ||
      !isEmail(email.trim()) || !project.trim() || project.length > 1000 ||
      mobile.length > 30 || (mobile.trim() && (!/^\+?[0-9 ()-]+$/.test(mobile.trim()) ||
      !/^\d{7,15}$/.test(mobile.replace(/\D/g, ""))))) return null;
  return { name: name.trim(), email: email.trim(), mobile: mobile.trim(), project: project.trim() };
}

// Short-lived per-instance throttling. No enquiry text is stored.
function limiter() {
  const counts = new Map();
  let resetAt = 0;
  return (key, limit) => {
    if (Date.now() >= resetAt) {
      counts.clear();
      resetAt = Date.now() + 600000;
    }
    const n = (counts.get(key) || 0) + 1;
    if (n > limit) return false;
    counts.set(key, n);
    return true;
  };
}

export function createContact(env = process.env, send = deliver, store = quotaStore(env), clock = Date.now) {
  const allow = limiter();
  // Retain only fingerprints and delivery outcomes, never the brief itself.
  const recent = new Map();
  return async function contact(req, res) {
    const reply = (status, result) => {
      res.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store" });
      res.end(JSON.stringify(result));
    };
    if (req.method !== "POST") {
      res.setHeader("Allow", "POST");
      return reply(405, { error: "method" });
    }
    const origin = req.headers.origin;
    const allowed = env.SITE_ORIGIN ? [env.SITE_ORIGIN] :
      ["http://" + req.headers.host, "https://" + req.headers.host];
    if (!allowed.includes(origin) || req.headers["sec-fetch-site"] === "cross-site")
      return reply(403, { error: "origin" });
    if (req.headers["content-type"]?.split(";")[0].trim().toLowerCase() !== "application/json")
      return reply(415, { error: "content" });
    if (!configured(env)) return reply(503, { error: "setup" });
    let data;
    try { data = validate(await readBody(req)); } catch { data = null; }
    if (!data) return reply(400, { error: "fields" });
    const id = req.headers["x-enquiry-id"];
    if (id !== undefined && !/^[0-9a-f]{32}$/.test(id)) return reply(400, { error: "fields" });
    const now = clock();
    const { day, retryAfter } = calendar(now);
    const key = id && createHash("sha256").update(day + id + JSON.stringify(data)).digest("hex");
    for (const [k, entry] of recent) if (entry.expires <= now) recent.delete(k);
    const previous = key && recent.get(key);
    const ip = req.socket.remoteAddress;
    if (!previous && (!allow("total", 50) || !allow("ip:" + ip, 12)))
      return reply(429, { error: "limit" });

    async function submit() {
      let slot;
      try {
        slot = await reserve(store, env, data.email, key, day);
      } catch {
        console.error("Contact form: daily limit storage unavailable.");
        return { error: "storage" };
      }
      if (slot.error) return slot;
      try {
        return await send(data, env);
      } catch (error) {
        // Never free a slot after a timeout if Google might have accepted the email.
        if (!(error instanceof DeliveryUncertain)) {
          try { await slot.release(); }
          catch { console.error("Contact form: daily slot could not be released."); }
        }
        return { error: "delivery" };
      }
    }

    const operation = previous ? previous.operation : submit();
    if (key && !previous) recent.set(key, { operation, expires: now + 600000 });
    const result = await operation;
    if (result.error) {
      if (key) recent.delete(key);
      if (result.error === "daily_limit") {
        res.setHeader("Retry-After", String(retryAfter));
        return reply(429, result);
      }
      if (result.error === "duplicate") return reply(409, result);
      return reply(result.error === "storage" ? 503 : 502, result);
    }
    if (!result.confirmed) console.warn("Contact form: confirmation could not be verified.");
    return reply(200, { ...result, testMode: Boolean(env.TEST_INBOX) });
  };
}
