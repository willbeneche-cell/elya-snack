import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
import fs from "node:fs";
const out = process.argv[2] ?? "/home/claude/elya/shots"; fs.mkdirSync(out, { recursive: true });
const pages = (process.argv[3] ?? "/fr,/fr/boutique,/fr/produits/sour-blast").split(",");
const browser = await chromium.launch();
const errors = [];
for (const [name, vp] of [["desktop", { width: 1440, height: 900 }], ["mobile", { width: 390, height: 844 }]]) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  page.on("console", (m) => { if (m.type() === "error") errors.push(`${name} ${m.text()}`); });
  page.on("pageerror", (e) => errors.push(`${name} PAGEERROR ${e.message}`));
  for (const p of pages) {
    await page.goto(`http://localhost:4173${p}`, { waitUntil: "networkidle" });
    await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } window.scrollTo(0, 0); });
    await page.waitForTimeout(500);
    const file = `${out}/${name}${p.replaceAll("/", "_")}.png`;
    await page.screenshot({ path: file, fullPage: true });
    console.log("shot", file);
  }
  await ctx.close();
}
await browser.close();
console.log("errors:", errors.length ? errors.join("\n") : "none");
