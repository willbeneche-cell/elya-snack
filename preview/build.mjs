import { build } from "/opt/npm-tools/node_modules/esbuild/lib/main.js";
import { compile } from "/opt/npm-tools/node_modules/tailwindcss/dist/lib.mjs";
import fs from "node:fs";
import path from "node:path";
const root = path.resolve(import.meta.dirname, "..");
const out = path.join(root, "preview", "dist");
fs.mkdirSync(out, { recursive: true });
const shims = path.join(root, "preview", "shims");
await build({
  entryPoints: [path.join(root, "preview", "entry.tsx")],
  bundle: true, format: "esm", outfile: path.join(out, "app.js"), jsx: "automatic", minify: false,
  define: { "process.env.NODE_ENV": JSON.stringify(process.env.PREVIEW_DEV ? "development" : "production") },
  alias: {
    "next/link": path.join(shims, "next-link.tsx"), "next/image": path.join(shims, "next-image.tsx"),
    "next/navigation": path.join(shims, "next-navigation.ts"), "next/font/google": path.join(shims, "next-font-google.ts"),
    "next/dynamic": path.join(shims, "next-dynamic.tsx"),
  },
  plugins: [{ name: "three-stub", setup(b) { b.onResolve({ filter: /components\/three\/PouchCarousel3D$/ }, () => ({ path: path.join(shims, "three-stub.tsx") })); } }],
  nodePaths: ["/opt/npm-tools/node_modules"], logLevel: "warning",
  logOverride: { "unsupported-directive": "silent" },
});
// Tailwind v4: compile globals.css and generate the classes used in the sources.
const twBase = "/opt/npm-tools/node_modules/tailwindcss";
const cssPath = path.join(root, "src", "app", "globals.css");
const compiler = await compile(fs.readFileSync(cssPath, "utf8"), {
  base: path.dirname(cssPath),
  loadStylesheet: async (id, base) => {
    const file = id === "tailwindcss" ? path.join(twBase, "index.css") : path.resolve(base, id);
    return { path: file, base: path.dirname(file), content: fs.readFileSync(file, "utf8") };
  },
});
const candidates = new Set();
const walk = (d) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) { if (f.name !== "dist") walk(p); } else if (/\.(tsx?|css)$/.test(f.name)) for (const tok of fs.readFileSync(p, "utf8").split(/[\s"'`{}<>]+/)) if (tok) candidates.add(tok); } };
walk(path.join(root, "src")); walk(path.join(root, "preview"));
fs.writeFileSync(path.join(out, "app.css"), compiler.build([...candidates]));
fs.writeFileSync(path.join(out, "index.html"), `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>ELYA (prévisualisation)</title><link rel="stylesheet" href="/app.css"></head><body><div id="root"></div><script type="module" src="/app.js"></script></body></html>`);
console.log("built", fs.statSync(path.join(out, "app.js")).size, "bytes js,", fs.statSync(path.join(out, "app.css")).size, "bytes css");
