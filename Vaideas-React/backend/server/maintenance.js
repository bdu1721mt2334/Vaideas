import { readFileSync } from "node:fs";

// One approved maintenance window only. No ongoing switch or environment change.
const start = Date.parse("2026-12-30T15:57:00+05:30");
const end = Date.parse("2027-01-04T15:57:00+05:30");
const page = new URL("./maintenance.html", import.meta.url);

export function serveScheduledMaintenance(req, res, now = Date.now()) {
  if (!(now >= start && now < end)) return false;
  if (req.method !== "GET" && req.method !== "HEAD") return false;
  const path = (req.url || "/").split("?")[0];
  if (path === "/api" || path.startsWith("/api/")) return false;
  const accept = String(req.headers?.accept || "").toLowerCase();
  if (path !== "/" && path !== "/index.html" && !accept.includes("text/html")) return false;

  // Fail open: if the notice is missing, leave the existing website available.
  let body;
  try {
    body = readFileSync(page);
  } catch {
    return false;
  }
  res.writeHead(503, {
    "Content-Type": "text/html; charset=utf-8",
    "Content-Length": body.length,
    "Cache-Control": "no-store, max-age=0",
    "Retry-After": new Date(end).toUTCString(),
    "X-Content-Type-Options": "nosniff",
  });
  res.end(req.method === "HEAD" ? undefined : body);
  return true;
}
