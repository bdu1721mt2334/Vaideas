import { zipSync, strToU8 } from "fflate";
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const root = fileURLToPath(new URL("../../", import.meta.url));
const read = path => readFileSync(join(root, path));
const json = value => strToU8(JSON.stringify(value, null, 2) + "\n");
const files = Object.create(null);
const { version, engines, dependencies } = JSON.parse(read("backend/package.json"));
const app = {
  name: "vaideas-hostinger", version, private: true, type: "module", engines,
  main: "server.js", scripts: { start: "node server.js" }, dependencies,
};
files["package.json"] = json(app);
files["server.js"] = strToU8('import "./backend/server/start.js";\n');

// Preserve the locked versions of the production dependencies only.
const source = JSON.parse(read("package-lock.json")).packages;
const packages = { "": { name: app.name, version, dependencies, engines } };
function includeRuntime(deps) {
  for (const name of Object.keys(deps || {})) {
    const key = "node_modules/" + name;
    if (packages[key]) continue;
    if (!source[key] || source[key].dev) throw new Error("Check runtime dependency " + name);
    packages[key] = source[key];
    includeRuntime(source[key].dependencies);
  }
}
includeRuntime(dependencies);
files["package-lock.json"] = json({ name: app.name, version, lockfileVersion: 3, requires: true, packages });

// Explicit allowlist. Never include the backend environment or the local credentials.
for (const file of ["start.js", "maintenance.js", "maintenance.html", "contact.js", "settings.js", "gmail.js", "daily-limit.js", "logo.png"]) {
  const path = "backend/server/" + file;
  files[path] = read(path);
}
function includeBuild(dir) {
  for (const item of readdirSync(join(root, dir), { withFileTypes: true })) {
    const path = dir + "/" + item.name;
    if (item.name.startsWith(".") || item.isSymbolicLink()) continue;
    if (item.isDirectory()) includeBuild(path);
    else if (item.isFile()) files[path] = read(path);
  }
}
includeBuild("frontend/dist");
if (!files["frontend/dist/index.html"]) throw new Error("Build frontend first.");
mkdirSync(join(root, "release"), { recursive: true });
writeFileSync(join(root, "release/Vaideas-Hostinger-Upload.zip"), zipSync(files, { level: 5 }));
console.log("Created release/Vaideas-Hostinger-Upload.zip without backend/.env.");
