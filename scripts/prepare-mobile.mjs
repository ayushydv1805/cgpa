import { mkdir, copyFile, cp } from "node:fs/promises";
import { resolve } from "node:path";

const root = process.cwd();
const target = resolve(root, "www");
await mkdir(target, { recursive: true });

const files = [
  "index.html",
  "styles.css",
  "app.js",
  "manifest.webmanifest",
  "service-worker.js"
];

for (const file of files) {
  await copyFile(resolve(root, file), resolve(target, file));
}

await cp(resolve(root, "assets"), resolve(target, "assets"), { recursive: true, force: true });
console.log("Prepared GradePilot web assets in ./www");
