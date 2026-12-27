import { randomUUID } from "node:crypto";
import { settings } from "../server/settings.js";
import { quotaStore } from "../server/daily-limit.js";

const { env, errors } = settings(process.env);
try {
  const probe = await quotaStore(env)("check-" + randomUUID(), "test");
  await probe.release();
  console.log("Daily limit folder is writable.");
} catch {
  errors.push("Set CONTACT_QUOTA_DIR to a private, writable folder.");
}
if (errors.length) {
  for (const error of errors) console.error(error);
  if (!env.GOOGLE_REFRESH_TOKEN) console.log("Complete the client settings, then run npm run authorize.");
  process.exitCode = 1;
} else {
  console.log("Local settings look ready. Mode:", env.MAIL_MODE);
  console.log("No email was sent. Submit a sample enquiry in test mode to verify Gmail.");
}
