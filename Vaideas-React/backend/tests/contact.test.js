import { test } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { once } from "node:events";
import { createContact } from "../server/contact.js";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { mkdtemp, rm, readdir } from "node:fs/promises";
import { settings } from "../server/settings.js";
import { diskStore } from "../server/daily-limit.js";
import { deliver, messages, DeliveryUncertain } from "../server/gmail.js";

const env = {
  GOOGLE_CLIENT_ID: "test-id", GOOGLE_CLIENT_SECRET: "test-secret",
  GOOGLE_REFRESH_TOKEN: "test-token", GMAIL_SENDER: "sender@example.org",
  CONTACT_TO: "studio@example.org",
};
const input = { name: "Asha", email: "asha+art@example.com", mobile: "+91 98765 43210", project: "Test project" };

async function folder(t) {
  const root = await mkdtemp(join(tmpdir(), "va-test-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  return root;
}

async function endpoint(t, config = env, send = async () => ({ confirmed: true }), store, clock) {
  store ??= diskStore(await folder(t));
  const server = createServer(createContact(config, send, store, clock));
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => server.close());
  const origin = "http://127.0.0.1:" + server.address().port;
  return (data, headers = {}) => fetch(origin + "/api/contact", {
    method: "POST", headers: { origin, "Content-Type": "application/json", ...headers },
    body: JSON.stringify(data),
  });
}

test("Google API receives the studio message first and an attachment-free confirmation second", async () => {
  const mails = [];
  const request = async (url, opts) => {
    if (url === "https://oauth2.googleapis.com/token") {
      assert.equal(opts.body.get("refresh_token"), "test-token");
      return Response.json({ access_token: "mock" });
    }
    assert.equal(url, "https://gmail.googleapis.com/gmail/v1/users/me/messages/send");
    assert.equal(opts.headers.Authorization, "Bearer mock");
    mails.push(Buffer.from(JSON.parse(opts.body).raw, "base64url").toString());
    return Response.json({ id: "mock-id" });
  };
  assert.deepEqual(await deliver(input, env, request), { confirmed: true });
  assert.equal(mails.length, 2);
  assert.match(mails[0], /To: studio@example.org/);
  assert.match(mails[0], /Reply-To: asha\+art@example.com/);
  for (const value of Object.values(input)) assert.ok(mails[0].includes(value));
  assert.match(mails[1], /To: asha\+art@example.com/);
  assert.match(mails[1], /Reply-To: studio@example.org/);
  for (const raw of mails) {
    assert.doesNotMatch(raw, /Content-ID:|Content-Disposition:|Content-Type: image|multipart\/mixed|cid:mark@/i);
    assert.match(raw, /multipart\/alternative/i);
  }
  assert.match(mails[1], /multipart\/alternative/);
  assert.ok(!mails[1].includes(input.project));
});

test("test inbox overrides both delivery destinations", () => {
  const both = messages(input, { ...env, TEST_INBOX: "safe@example.com" });
  assert.ok(both.every(m => m.to === "safe@example.com"));
  assert.ok(both.every(mail => mail.html.includes("https://vaideas.vercel.app/logo.webp")));
  assert.ok(both[1].text.includes("as soon as possible"));
});

test("failed studio message prevents confirmation, failed confirmation preserves success", async () => {
  for (const failAt of [1, 2]) {
    let attempts = 0;
    const request = async url => {
      if (url.endsWith("/token")) return Response.json({ access_token: "mock" });
      return ++attempts === failAt ? new Response(null, { status: 403 }) : Response.json({ id: "ok" });
    };
    const result = deliver(input, env, request);
    if (failAt === 1) await assert.rejects(result);
    else assert.deepEqual(await result, { confirmed: false });
    assert.equal(attempts, failAt);
  }
});

test("rejects malformed, foreign, bot and oversized submissions before sending", async t => {
  let sent = 0;
  const post = await endpoint(t, env, async () => { sent++; return { confirmed: true }; });
  for (const bad of [{ email: "a@a.test,b@b.test" }, { email: "a@a.test\nBcc:b@b.test" },
    { mobile: "1234" }, { name: " " }, { project: "x".repeat(1001) }, { name: 123 },
    { website: "spam" }, { project: "" }, { extra: "x".repeat(9000) }]) {
    assert.equal((await post({ ...input, ...bad })).status, 400);
  }
  assert.equal((await post(input, { origin: "https://other.example" })).status, 403);
  assert.equal((await post(input, { "Content-Type": "text/plain" })).status, 415);
  assert.equal(sent, 0);
});

test("no credentials means no success", async t => {
  const post = await endpoint(t, {});
  assert.equal((await post(input)).status, 503);
});

test("allows blank phone, drops client routing fields, limits repeated requests", async t => {
  let received;
  const post = await endpoint(t, env, async data => { received = data; return { confirmed: true }; });
  for (let i = 0; i < 3; i++) {
    const res = await post({ ...input, mobile: "", to: "random@example.com" });
    assert.deepEqual(await res.json(), { confirmed: true, testMode: false });
  }
  assert.deepEqual(received, { ...input, mobile: "" });
  assert.equal((await post(input)).status, 429);
});

test("the same submission is sent once for parallel requests and a lost-response retry", async t => {
  let sends = 0;
  const post = await endpoint(t, env, async () => {
    sends++;
    await new Promise(resolve => setTimeout(resolve, 40));
    return { confirmed: true };
  });
  const headers = { "x-enquiry-id": "a".repeat(32) };
  const responses = await Promise.all([post(input, headers), post(input, headers)]);
  responses.push(await post(input, headers));
  for (const response of responses) assert.deepEqual(await response.json(), { confirmed: true, testMode: false });
  assert.equal(sends, 1);
  assert.equal((await post({ ...input, project: "Changed brief" }, headers)).status, 200);
  assert.equal(sends, 2);
});

test("reuses a warm token, refreshes on a 401 and never retries an uncertain send", async () => {
  const config = { ...env };
  let authorizations = 0, attempts = 0;
  const request = async (url, options) => {
    if (url.endsWith("/token")) return Response.json({ access_token: "token" + ++authorizations, expires_in: 3600 });
    attempts++;
    if (attempts === 3) return new Response(null, { status: 401 });
    if (attempts === 6) throw new Error("Timeout");
    assert.equal(options.headers.Authorization, "Bearer token" + authorizations);
    return Response.json({ id: "mock" });
  };
  assert.deepEqual(await deliver(input, config, request), { confirmed: true });
  assert.deepEqual(await deliver(input, config, request), { confirmed: true });
  assert.equal(authorizations, 2);
  assert.equal(attempts, 5);
  await assert.rejects(deliver(input, config, request), DeliveryUncertain);
  assert.equal(attempts, 6);
});

test("two simultaneous enquiries share the access token request", async () => {
  const config = { ...env };
  let auth = 0, sent = 0;
  const request = async url => {
    if (url.endsWith("/token")) {
      auth++;
      return Response.json({ access_token: "shared", expires_in: 3600 });
    }
    sent++;
    return Response.json({ id: "mock" });
  };
  await Promise.all([deliver(input, config, request), deliver({ ...input, email: "another@example.com" }, config, request)]);
  assert.equal(auth, 1);
  assert.equal(sent, 4);
});

test("three per Gmail mailbox across instances, with IST calendar reset and no messages on #4", async t => {
  let now = Date.parse("2026-12-27T18:29:59Z");
  let sent = 0;
  const root = await folder(t);
  const api = () => endpoint(t, env, async () => { sent++; return { confirmed: true }; }, diskStore(root), () => now);
  const post = await api();
  for (const email of ["Asha.Art@gmail.com", "ashaart+brief@gmail.com", "ASH.AART@googlemail.com"]) {
    assert.equal((await post({ ...input, email })).status, 200);
  }
  const afterRestart = await api();
  const blocked = await afterRestart({ ...input, email: "ashaart@gmail.com" });
  assert.equal(blocked.status, 429);
  assert.equal(blocked.headers.get("retry-after"), "1");
  assert.deepEqual(await blocked.json(), { error: "daily_limit" });
  assert.equal(sent, 3);
  assert.ok((await readdir(root)).every(name => !name.includes("asha")));
  assert.equal((await afterRestart({ ...input, email: "other@gmail.com" })).status, 200);
  now += 1000;
  assert.equal((await afterRestart({ ...input, email: "ashaart@gmail.com" })).status, 200);
  assert.equal(sent, 5);
});

test("simultaneous requests on two servers can claim only three slots", async t => {
  const root = await folder(t);
  let count = 0;
  const send = async () => { count++; return { confirmed: true }; };
  const posts = await Promise.all([0,1].map(() => endpoint(t, env, send, diskStore(root))));
  const responses = await Promise.all(Array.from({ length: 10 }, (_, i) => posts[i%2](input)));
  assert.equal(responses.filter(r => r.status === 200).length, 3);
  assert.equal(responses.filter(r => r.status === 429).length, 7);
  assert.equal(count, 3);
});

test("definite failure releases a slot, failed acknowledgement still counts", async t => {
  let n = 0;
  const post = await endpoint(t, env, async () => {
    if (++n === 1) throw new Error("Rejected");
    return { confirmed: n !== 2 };
  });
  for (const status of [502, 200, 200, 200, 429]) assert.equal((await post(input)).status, status);
  assert.equal(n, 4);
});

test("a timeout keeps its slot and cannot trigger a repeat send", async t => {
  let n = 0;
  const post = await endpoint(t, env, async () => { n++; throw new DeliveryUncertain(); });
  const headers = { "x-enquiry-id": "9".repeat(32) };
  assert.equal((await post(input, headers)).status, 502);
  assert.equal((await post(input, headers)).status, 409);
  assert.equal(n, 1);
});

test("a storage failure prevents delivery", async t => {
  let sends = 0;
  const failed = await endpoint(t, env, async () => { sends++; }, async () => { throw new Error("No storage"); });
  assert.equal((await failed(input)).status, 503);
  assert.equal(sends, 0);
});

test("missing mode defaults to safe testing through the sender", () => {
  const config = settings(env);
  assert.deepEqual(config.errors, []);
  assert.equal(config.env.MAIL_MODE, "test");
  const pair = messages(input, config.env);
  assert.ok(pair.every(mail => mail.to === env.GMAIL_SENDER));
});

test("an explicit test inbox overrides both messages", () => {
  const config = settings({ ...env, MAIL_MODE: "test", TEST_INBOX: "review@example.org" });
  assert.deepEqual(config.errors, []);
  assert.ok(messages(input, config.env).every(mail => mail.to === "review@example.org"));
});

test("live mail is delivered to the correct recipients and conflicting settings are blocked", () => {
  const live = { ...env, MAIL_MODE: "live", SITE_ORIGIN: "https://studio.example.org" };
  const config = settings(live);
  assert.deepEqual(config.errors, []);
  assert.deepEqual(messages(input, config.env).map(m => m.to), [env.CONTACT_TO, input.email]);
  for (const invalid of [{ MAIL_MODE: "wrong" }, { TEST_INBOX: "test@example.org" }, { SITE_ORIGIN: "https://example.org/path" }]) {
    const bad = settings({ ...live, ...invalid });
    assert.ok(bad.errors.length);
    assert.equal(bad.env.GOOGLE_REFRESH_TOKEN, "");
  }
});

test("new days remove only expired marker files", async t => {
  const dir = await folder(t);
  const store = diskStore(dir);
  await store("2026-01-01-" + "a".repeat(64) + "-1", "test");
  await store("unrelated", "keep");
  const fresh = "2026-01-05-" + "b".repeat(64) + "-1";
  await store(fresh, "test");
  assert.deepEqual((await readdir(dir)).sort(), [fresh, "unrelated"]);
});

test("studio HTML escapes the brief and links to the visitor", () => {
  const [studio] = messages({ ...input, name: "A & B", project: "<img onerror=x>\nLine 2", mobile: "" },env);
  assert.ok(studio.html.includes("A &amp; B"));
  assert.ok(studio.html.includes("&lt;img onerror=x&gt;<br>Line 2"));
  assert.ok(studio.html.includes("mailto:asha%2Bart@example.com"));
  assert.ok(!studio.html.includes("tel:"));
  assert.equal(studio.attachments, undefined);
});

test("both emails use the public logo with no attached image", () => {
  for (const [origin, url] of [
    ["http://localhost:5173", "https://vaideas.vercel.app/logo.webp"],
    ["https://www.example.com", "https://www.example.com/logo.webp"],
  ]) {
    for (const mail of messages(input, { ...env, SITE_ORIGIN: origin })) {
      assert.ok(mail.html.includes('src="' + url + '"'));
      assert.ok(mail.html.includes('alt="Vaideas Works"'));
      assert.equal(mail.attachments, undefined);
      assert.doesNotMatch(mail.html, /cid:/);
    }
  }
});
