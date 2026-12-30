import { createServer } from "node:http";
import { fileURLToPath } from "node:url";
import sirv from "sirv";
import { createContact } from "./contact.js";
import { settings } from "./settings.js";
import { serveScheduledMaintenance } from "./maintenance.js";

const { env, errors } = settings(process.env);
if (errors.length) console.warn("Contact form disabled.", ...errors);
else console.log("Contact delivery mode", env.MAIL_MODE);
const contact = createContact(env);

const apiOnly = process.argv.includes("--api-only");
const dist = fileURLToPath(new URL("../../frontend/dist/", import.meta.url));
const files = apiOnly ? null : sirv(dist, { etag: true });
const port = Number(process.env.PORT || 3000);

createServer((req, res) => {
  const path = req.url.split("?")[0];
  if (path === "/api/contact") return contact(req, res);
  if (path === "/api/health" && req.method === "GET") {
    res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
    return res.end(JSON.stringify({ ok: true }));
  }
  if (files && serveScheduledMaintenance(req, res)) return;
  if (files) return files(req, res);
  res.writeHead(404).end();
}).listen(port, apiOnly ? "127.0.0.1" : undefined, () => {
  console.log(`Vaideas ${apiOnly ? "API" : "website and API"} listening on port ${port}`);
});
