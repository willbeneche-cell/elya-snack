// Copies three.js's Draco decoder into public/draco so compressed GLB files load without a CDN.
import fs from "node:fs";
import path from "node:path";

const src = path.join("node_modules", "three", "examples", "jsm", "libs", "draco", "gltf");
const dst = path.join("public", "draco");
if (!fs.existsSync(src)) {
  console.warn(`[elya] Draco decoder not found in ${src}; 3D models will not load until it is copied.`);
  process.exit(0);
}
fs.mkdirSync(dst, { recursive: true });
for (const file of fs.readdirSync(src)) fs.copyFileSync(path.join(src, file), path.join(dst, file));
console.log("[elya] Draco decoder copied to public/draco");
