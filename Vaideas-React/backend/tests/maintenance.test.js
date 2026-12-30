import test from "node:test";
import assert from "node:assert/strict";
import { serveScheduledMaintenance } from "../server/maintenance.js";
const start = Date.parse("2026-12-30T15:57:00+05:30");
const end = Date.parse("2027-01-04T15:57:00+05:30");
function invoke(now, {url = "/", method = "GET", accept = "text/html"} = {}) {
  let status, headers, body, ended = false;
  const handled = serveScheduledMaintenance({url, method, headers: {accept}}, {
    writeHead(s, h) { status = s; headers = h; },
    end(b) { body = b; ended = true; }
  }, now);
  return {handled, status, headers, body, ended};
}
test("normal site before and after the fixed maintenance period", () => {
  for (const now of [start - 1, end, end + 1]) {
    const response = invoke(now);
    assert.equal(response.handled, false);
    assert.equal(response.ended, false);
  }
});
test("scheduled notice includes truthful text and fixed rollback deadline", () => {
  const r = invoke(start);
  assert.equal(r.handled, true);
  assert.equal(r.status, 503);
  assert.equal(r.headers["Retry-After"], new Date(end).toUTCString());
  assert.match(r.headers["Cache-Control"], /no-store/);
  assert.match(r.body.toString(), /Scheduled maintenance/);
  assert.match(r.body.toString(), /4 January 2027, 3:57 PM IST/);
  assert.equal(r.headers["Content-Length"], r.body.length);
});
test("last moment remains within the approved window", () => {
  assert.equal(invoke(end - 1).handled, true);
});
test("direct page and HEAD requests during window", () => {
  assert.equal(invoke(start, {url: "/about"}).handled, true);
  assert.equal(invoke(start, {url: "/index.html?version=1"}).handled, true);
  const r = invoke(start, {method: "HEAD"});
  assert.equal(r.status, 503);
  assert.equal(r.body, undefined);
});
test("API calls and non-page resource requests are not intercepted", () => {
  for (const request of [
    {url: "/api/health"},
    {url: "/api/contact", method: "POST"},
    {url: "/api/other"},
    {url: "/assets/index.js", accept: "*/*"},
    {url: "/", method: "POST"}
  ]) assert.equal(invoke(start, request).handled, false);
});
