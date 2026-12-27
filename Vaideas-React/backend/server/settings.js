import { isEmail } from "./gmail.js";

// Missing mode always routes mail to a controlled test inbox.
export function settings(source) {
  const env = { ...source };
  const errors = [];
  const mode = (env.MAIL_MODE || "test").trim().toLowerCase();
  if (!["test", "live"].includes(mode)) errors.push("Set MAIL_MODE to test or live.");
  env.MAIL_MODE = mode;
  for (const key of ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET", "GOOGLE_REFRESH_TOKEN",
    "GMAIL_SENDER", "CONTACT_TO", "TEST_INBOX", "SITE_ORIGIN", "CONTACT_QUOTA_DIR"]) {
    env[key] = (env[key] || "").trim();
  }
  for (const key of ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET", "GOOGLE_REFRESH_TOKEN"]) {
    if (!env[key]) errors.push("Missing " + key + ".");
  }
  for (const key of ["GMAIL_SENDER", "CONTACT_TO"]) {
    if (!isEmail(env[key])) errors.push("Enter a valid " + key + " email address.");
  }
  if (mode === "test") {
    env.TEST_INBOX ||= env.GMAIL_SENDER;
    if (env.TEST_INBOX && !isEmail(env.TEST_INBOX)) errors.push("Check TEST_INBOX.");
  } else if (env.TEST_INBOX) {
    errors.push("Remove TEST_INBOX before enabling live delivery.");
  }
  if (env.SITE_ORIGIN) {
    try {
      const url = new URL(env.SITE_ORIGIN);
      if (!["http:", "https:"].includes(url.protocol) || url.origin !== env.SITE_ORIGIN)
        throw new Error();
    } catch {
      errors.push("SITE_ORIGIN must be an exact origin without a path or trailing slash.");
    }
  }
  // Allow the portfolio and Copy brief to work even before email is configured.
  if (errors.length) env.GOOGLE_REFRESH_TOKEN = "";
  return { env, errors };
}
