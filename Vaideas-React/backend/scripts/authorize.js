import { createServer } from "node:http";
import { randomBytes } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";

const { GOOGLE_CLIENT_ID: client_id, GOOGLE_CLIENT_SECRET: client_secret, GMAIL_SENDER } = process.env;
if (!client_id || !client_secret || !GMAIL_SENDER) {
  console.error("Fill in GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET and GMAIL_SENDER in .env first.");
  process.exit(1);
}
const redirect_uri = "http://127.0.0.1:53682/oauth2callback";
const state = randomBytes(32).toString("hex");
const params = new URLSearchParams({
  client_id, redirect_uri, state, response_type: "code",
  access_type: "offline", prompt: "consent", login_hint: GMAIL_SENDER,
  scope: "https://www.googleapis.com/auth/gmail.send",
});
const server = createServer(async (req, res) => {
  const url = new URL(req.url, redirect_uri);
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  if (url.pathname !== "/oauth2callback" || url.searchParams.get("state") !== state) {
    res.writeHead(400).end("Invalid authorization request.");
    return;
  }
  clearTimeout(timer);
  server.close();
  try {
    const code = url.searchParams.get("code");
    if (!code) throw new Error();
    const response = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST", signal: AbortSignal.timeout(15000),
      body: new URLSearchParams({ client_id, client_secret, code, redirect_uri, grant_type: "authorization_code" }),
    });
    const { refresh_token } = await response.json();
    if (!response.ok || !refresh_token || /[\r\n]/.test(refresh_token)) throw new Error();
    const env = await readFile(".env", "utf8");
    const line = "GOOGLE_REFRESH_TOKEN=" + refresh_token;
    const updated = /^GOOGLE_REFRESH_TOKEN=.*$/m.test(env)
      ? env.replace(/^GOOGLE_REFRESH_TOKEN=.*$/gm, () => line)
      : env.trimEnd() + "\n" + line + "\n";
    await writeFile(".env", updated, { mode: 0o600 });
    console.log("Authorization saved in .env. Restart the website server.");
    res.end("Gmail connected. You can close this tab.");
  } catch {
    process.exitCode = 1;
    res.writeHead(400).end("Authorization failed. Check the Google OAuth client, redirect URI and consent settings, then run the command again.");
  }
});
const timer = setTimeout(() => server.close(), 300000);
server.listen(53682, "127.0.0.1", () => {
  console.log("Open this URL within 5 minutes. Sign in with your configured Gmail sender.");
  console.log("https://accounts.google.com/o/oauth2/v2/auth?" + params);
});
