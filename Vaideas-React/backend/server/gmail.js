import nodemailer from "nodemailer";

// A public HTTPS image avoids MIME attachments. Local development uses the live site.
function publicLogo(env) {
  const fallback = "https://vaideas.vercel.app/logo.webp";
  try {
    const site = new URL(env.SITE_ORIGIN);
    if (site.protocol !== "https:" || !site.hostname.includes(".") ||
        /(^|\.)(localhost|local|test)$|^[0-9.]+$/i.test(site.hostname)) return fallback;
    return new URL("/logo.webp", site.origin).href;
  } catch {
    return fallback;
  }
}

const composer = nodemailer.createTransport({
  streamTransport: true, buffer: true, newline: "windows",
  disableFileAccess: true, disableUrlAccess: true,
});

export function isEmail(value) {
  if (typeof value !== "string" || value.length > 180) return false;
  const [local, domain, extra] = value.split("@");
  return extra === undefined && !!local && local.length <= 64 &&
    /^[a-z0-9_+'%-]+(?:\.[a-z0-9_+'%-]+)*$/i.test(local) &&
    !!domain && /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i.test(domain);
}

export function configured(env) {
  return !!(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET && env.GOOGLE_REFRESH_TOKEN &&
    isEmail(env.GMAIL_SENDER) && isEmail(env.CONTACT_TO) && (!env.TEST_INBOX || isEmail(env.TEST_INBOX)));
}

const thanks = "Thanks for getting in touch with Vaideas Works.";
const followUp = "We’ve received your project enquiry. Our team will reach out to you as soon as possible.";

function escapeHtml(value) {
  const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  return String(value ?? "").replace(/[&<>"']/g, c => entities[c]);
}

function studioEmail(data, logoUrl) {
  const now = new Date();
  const format = options => now.toLocaleString("en-IN", { timeZone: "Asia/Kolkata", ...options });
  const date = format({ day: "2-digit", month: "short", year: "numeric" });
  const time = format({ hour: "2-digit", minute: "2-digit", hour12: true });
  const email = escapeHtml(data.email);
  const address = "mailto:" + encodeURIComponent(data.email).replace("%40","@");
  const phone = (data.mobile || "").replace(/[^0-9+]/g, "");
  const label = "font:700 11px/16px Arial,sans-serif;letter-spacing:1.6px;color:#756d66;text-transform:uppercase";
  const holes = '<td align="center"><div style="width:9px;height:6px;background:#ba8476;border-radius:1px;font-size:1px;line-height:6px">&nbsp;</div></td>'.repeat(24);
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>@media only screen and (max-width:520px){
.vpad{padding-left:22px!important;padding-right:22px!important}
.vtitle{font-size:36px!important;line-height:36px!important}
.vkey{width:72px!important;font-size:10px!important}
.vouter{padding:10px 6px!important}
.vvalue{font-size:15px!important}
}</style></head>
<body style="margin:0;padding:0;background:#eae8e3">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#eae8e3">
<tr><td class="vouter" align="center" style="padding:28px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#fffdf7" style="max-width:600px;table-layout:fixed;font-family:Arial,Helvetica,sans-serif;color:#171414;border-radius:14px">
<tr><td class="vpad" bgcolor="#110a0b" style="background-image:linear-gradient(110deg,#0a0708 35%,#39080b 80%,#690f11);border-radius:14px 14px 0 0;padding:26px 34px 24px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
<td><img src="${logoUrl}" alt="Vaideas Works" width="118" style="display:block;border:0;color:#fffaf2;font-weight:bold"></td>
<td align="right" style="font:700 11px/18px Arial,sans-serif;letter-spacing:1px;text-transform:uppercase;color:#fff8ed">${date}<br><span style="font-weight:400;color:#ecd4cf">${time} IST</span></td>
</tr></table>
<h1 class="vtitle" style="font:900 52px/50px 'Arial Black',Arial,sans-serif;letter-spacing:-1.8px;color:#fffaf0;margin:28px 0 0">NEW PROJECT<br><span style="color:#ff443e">ENQUIRY.</span></h1>
</td></tr>
<tr><td bgcolor="#160c0d" style="padding:6px 4px"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="table-layout:fixed"><tr>${holes}</tr></table></td></tr>
<tr><td class="vpad" style="padding:28px 34px 30px">
<div style="${label}">Contact details</div>
<h2 style="margin:6px 0 12px;font:700 25px/32px Arial,sans-serif;letter-spacing:-.6px;overflow-wrap:anywhere;word-break:break-word">${escapeHtml(data.name)}</h2>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="table-layout:fixed">
<tr><td class="vkey" width="96" style="${label};padding:10px 0;border-top:1px solid #e5dfd5">Email</td>
<td class="vvalue" style="padding:10px 0;border-top:1px solid #e5dfd5;font:16px/23px Arial,sans-serif;word-break:break-all"><a href="${address}" style="color:#221b1b;text-decoration:underline">${email}</a></td></tr>
<tr><td class="vkey" width="96" style="${label};padding:10px 0;border-top:1px solid #e5dfd5;border-bottom:1px solid #e5dfd5">Mobile</td>
<td class="vvalue" style="padding:10px 0;border-top:1px solid #e5dfd5;border-bottom:1px solid #e5dfd5;font:16px/23px Arial,sans-serif;overflow-wrap:anywhere">${phone ? `<a href="tel:${phone}" style="color:#221b1b;text-decoration:none">${escapeHtml(data.mobile)}</a>` : "Not provided"}</td></tr>
</table>
<div style="margin:24px 0;background:#f4f0e8;border-left:3px solid #f53732;padding:17px 18px">
<div style="${label};color:#9c302b">Project brief</div>
<p style="font:16px/25px Arial,sans-serif;margin:8px 0 0;overflow-wrap:anywhere;word-break:break-word">${escapeHtml(data.project).replace(/\r\n?|\n/g,"<br>")}</p>
</div>
<table role="presentation" cellpadding="0" cellspacing="0"><tr><td bgcolor="#fc4039" style="border-radius:26px">
<a href="${address}?subject=Re%3A%20Your%20Vaideas%20Works%20enquiry" style="display:inline-block;padding:15px 22px;font:700 13px/18px Arial,sans-serif;letter-spacing:.6px;color:#140707;text-decoration:none">REPLY BY EMAIL &nbsp; &rarr;</a>
</td></tr></table>
</td></tr></table></td></tr></table></body></html>`;
}

export function messages(data, env) {
  const logoUrl = escapeHtml(publicLogo(env));
  const from = { name: "Vaideas Works", address: env.GMAIL_SENDER };
  const studio = {
    from, to: env.TEST_INBOX || env.CONTACT_TO, replyTo: data.email,
    subject: "New project enquiry | Vaideas Works",
    html: studioEmail(data, logoUrl),
    text: [
      "New enquiry from the Vaideas Works website", "",
      "Name: " + data.name, "Email: " + data.email,
      "Mobile: " + (data.mobile || "Not provided"), "", "Project brief", data.project,
    ].join("\n"),
  };
  // Keep the automatic reply fixed so the endpoint cannot relay user-supplied content.
  const confirmation = {
    from, to: env.TEST_INBOX || data.email, replyTo: env.CONTACT_TO,
    subject: "We received your enquiry | Vaideas Works",
    headers: { "Auto-Submitted": "auto-replied" },
    text: [thanks, followUp, "You can reply to this email to share anything else.", "The Vaideas Works team"].join("\n\n"),
    html: `<!doctype html><html lang="en"><body style="margin:0;background:#eeeae4">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center" style="padding:24px 10px">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#fffdf8;font-family:Arial,sans-serif;color:#171312">
      <tr><td bgcolor="#100b0c" style="padding:24px 30px;border-bottom:4px solid #f83c32">
        <img src="${logoUrl}" width="135" alt="Vaideas Works" style="display:block;border:0;color:#fffaf2;font:bold 16px Arial,sans-serif">
      </td></tr><tr><td style="padding:30px;font-size:16px;line-height:1.55">
        <h1 style="margin:0 0 18px;font-size:26px;line-height:1.2">${thanks}</h1>
        <p>${followUp}</p><p>You can reply to this email to share anything else.</p>
        <p style="margin:24px 0 0"><strong>The Vaideas Works team</strong></p>
      </td></tr></table></td></tr></table></body></html>`,
  };
  return [studio, confirmation];
}

// A warm server can use the same access token until just before it expires.
const sessions = new WeakMap();
async function authenticate(env, request) {
  const auth = await request("https://oauth2.googleapis.com/token", {
    method: "POST", signal: AbortSignal.timeout(5000),
    body: new URLSearchParams({
      client_id: env.GOOGLE_CLIENT_ID, client_secret: env.GOOGLE_CLIENT_SECRET,
      refresh_token: env.GOOGLE_REFRESH_TOKEN, grant_type: "refresh_token",
    }),
  });
  if (!auth.ok) throw new Error("Google authorization failed");
  const { access_token, expires_in } = await auth.json();
  if (!access_token) throw new Error("No Google access token");
  return { token: access_token, expires: Date.now() + (Number(expires_in || 0) - 60) * 1000 };
}

async function access(env, request) {
  let session = sessions.get(env);
  if (!session || session.expires <= Date.now()) {
    session = { expires: Infinity, ready: authenticate(env, request) };
    sessions.set(env, session);
  }
  try {
    const result = await session.ready;
    session.expires = result.expires;
    return result.token;
  } catch (error) {
    if (sessions.get(env) === session) sessions.delete(env);
    throw error;
  }
}

export class DeliveryUncertain extends Error {}

export async function deliver(data, env, request = fetch) {
  const [studio, confirmation] = messages(data, env);
  const deadline = Date.now() + 22000;
  let token = await access(env, request);
  let refreshed = false;

  async function send(mail) {
    const { message } = await composer.sendMail(mail);
    const body = JSON.stringify({ raw: message.toString("base64url") });
    const post = () => request("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", {
      method: "POST", signal: AbortSignal.timeout(Math.max(1, Math.min(7000, deadline - Date.now()))),
      headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
      body,
    });
    const attempt = async () => {
      try { return await post(); }
      catch { throw new DeliveryUncertain("Gmail response unknown"); }
    };
    let response = await attempt();
    // Only retry an explicit authentication rejection. A timeout may mean Gmail already sent it.
    if (response.status === 401 && !refreshed && deadline - Date.now() > 5000) {
      refreshed = true;
      sessions.delete(env);
      token = await access(env, request);
      response = await attempt();
    }
    if (!response.ok) throw new Error("Gmail send failed");
    if (!(await response.json().catch(() => null))?.id) throw new DeliveryUncertain("Gmail response unknown");
  }

  await send(studio);
  try {
    await send(confirmation);
    return { confirmed: true };
  } catch {
    // Google accepted the lead. Do not ask visitors to submit it twice.
    return { confirmed: false };
  }
}
