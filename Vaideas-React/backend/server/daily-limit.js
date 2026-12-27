import { createHmac, randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile, readdir, unlink } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";


const dayMs = 86400000;
const istOffset = 330 * 60000;

export function calendar(now) {
  const shifted = now + istOffset;
  return {
    day: new Date(shifted).toISOString().slice(0, 10),
    retryAfter: Math.ceil((dayMs - shifted % dayMs) / 1000),
  };
}

export function mailbox(email) {
  const [user, domain] = email.trim().toLowerCase().split("@");
  if (domain === "gmail.com" || domain === "googlemail.com") {
    return user.split("+")[0].replaceAll(".", "") + "@gmail.com";
  }
  return user + "@" + domain;
}

// Each file is a single slot. Exclusive creation works across processes on one disk.
export function diskStore(root) {
  let cleanedDay;
  return async (name, marker) => {
    await mkdir(root, { recursive: true, mode: 0o700 });
    const day = name.slice(0, 10);
    if (/^\d{4}-\d{2}-\d{2}$/.test(day) && day !== cleanedDay) {
      cleanedDay = day;
      // Restrict cleanup to our old marker format. Leave unrelated files alone.
      const before = calendar(Date.parse(day) - 2 * dayMs).day;
      for (const entry of await readdir(root)) {
        if (/^\d{4}-\d{2}-\d{2}-[a-f0-9]{64}-[123]$/.test(entry) && entry.slice(0,10) < before) {
          await unlink(join(root, entry)).catch(() => {});
        }
      }
    }
    const file = join(root, name);
    try {
      await writeFile(file, marker, { flag: "wx", mode: 0o600 });
      return { release: () => unlink(file) };
    } catch (error) {
      if (error.code !== "EEXIST") throw error;
      const existing = await readFile(file, "utf8");
      // A concurrently created marker may not have finished writing yet.
      if (!existing) {
        await new Promise(resolve => setTimeout(resolve, 15));
        const ready = await readFile(file, "utf8");
        if (!ready) throw new Error("Incomplete slot");
        return { existing: ready };
      }
      return { existing };
    }
  };
}

export function quotaStore(env) {
  return diskStore(env.CONTACT_QUOTA_DIR || join(homedir(), ".vaideas-daily"));
}

export async function reserve(store, env, email, id, day) {
  const tag = createHmac("sha256", env.GOOGLE_CLIENT_SECRET)
    .update(["contact", env.TEST_INBOX ? "test" : "live", day, mailbox(email)].join("|"))
    .digest("hex");
  const marker = id || randomUUID();
  for (let i = 1; i <= 3; i++) {
    const slot = await store(day + "-" + tag + "-" + i, marker);
    if (slot.release) return slot;
    if (slot.existing === marker) return { error: "duplicate" };
  }
  return { error: "daily_limit" };
}
