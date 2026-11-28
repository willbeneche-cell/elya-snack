import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
const BASE = "http://localhost:4173";
const out = process.argv[2] ?? "/home/claude/elya/shots";
const res = []; const check = (n, ok, d = "") => { res.push(ok); console.log(`${ok ? "PASS" : "FAIL"}  ${n}${d ? "  (" + d + ")" : ""}`); };
const errs = [];
const b = await chromium.launch();
const watch = (p) => { p.on("pageerror", (e) => errs.push(`${p.url()}: ${e.message}`)); p.on("console", (m) => m.type() === "error" && errs.push(`${p.url()}: ${m.text()}`)); };

const routes = ["", "/boutique", "/produits/sour-blast", "/favoris", "/box", "/commande", "/suivi", "/faq", "/livraison-retours", "/mentions-legales", "/cgv", "/confidentialite", "/cookies"];
const en = { "/boutique": "/shop", "/produits/sour-blast": "/products/sour-blast", "/favoris": "/favorites", "/commande": "/checkout", "/suivi": "/tracking", "/livraison-retours": "/shipping-returns", "/mentions-legales": "/legal-notice", "/cgv": "/terms", "/confidentialite": "/privacy" };

// 1. Every page, FR + EN, desktop + mobile: renders, no JS error, no horizontal overflow, has an h1.
for (const [label, opts] of [["desktop", { viewport: { width: 1440, height: 900 } }], ["mobile", { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }]]) {
  const p = await (await b.newContext(opts)).newPage(); watch(p);
  let bad = [];
  for (const r of routes) for (const loc of ["fr", "en"]) {
    const path = `/${loc}${loc === "en" ? en[r] ?? r : r}`;
    await p.goto(BASE + path, { waitUntil: "networkidle" });
    await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); } });
    await p.waitForTimeout(250);
    const info = await p.evaluate(() => ({ over: document.documentElement.scrollWidth - innerWidth, h1: document.querySelectorAll("h1").length, notFound: /mangée|got eaten/.test(document.body.innerText), hidden: [...document.querySelectorAll("[data-reveal]")].filter((e) => { const r = e.getBoundingClientRect(); return !e.hasAttribute("data-shown") && r.height > 0 && r.left < innerWidth && r.right > 0; }).length }));
    if (info.over > 0 || info.h1 < 1 || info.notFound) bad.push(`${path} over=${info.over} h1=${info.h1} 404=${info.notFound}`);
    if (info.hidden > 0) bad.push(`${path}: ${info.hidden} élément(s) restés invisibles après défilement`);
  }
  check(`${label} : 26 pages FR/EN accessibles, sans débordement, tout apparaît au défilement`, bad.length === 0, bad.join(" ; "));
}

// 2. Reduced motion: nothing hidden, no reveal class, hero visible at once.
{
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" })).newPage(); watch(p);
  await p.goto(`${BASE}/fr`, { waitUntil: "networkidle" });
  const st = await p.evaluate(() => ({ on: document.documentElement.classList.contains("reveal-on"), logo: getComputedStyle(document.querySelector(".intro-logo")).opacity, anim: getComputedStyle(document.querySelector(".intro-logo")).animationDuration }));
  await p.evaluate(() => window.scrollTo(0, 1600)); await p.waitForTimeout(100);
  const op = await p.evaluate(() => Math.min(...[...document.querySelectorAll("[data-reveal]")].map((e) => Number(getComputedStyle(e).opacity))));
  check("réduire les animations : aucune apparition retardée, logo visible immédiatement", !st.on && st.logo === "1" && op > 0.9, JSON.stringify({ ...st, minOpacity: op }));
  await p.getByRole("link", { name: "Voir la boutique" }).click(); await p.waitForURL("**/boutique");
  const pe = await p.evaluate(() => getComputedStyle(document.querySelector(".page-enter")).animationDuration);
  check("réduire les animations : transition de page neutralisée", parseFloat(pe) < 0.01, pe);
}

// 3. Interactions on desktop.
{
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage(); watch(p);
  await p.goto(`${BASE}/fr`, { waitUntil: "networkidle" }); await p.waitForTimeout(1600);
  // page transition via a real link click
  await p.getByRole("link", { name: "Voir la boutique" }).click(); await p.waitForURL("**/fr/boutique");
  const anim = await p.evaluate(() => document.querySelector(".page-enter")?.getAnimations().length ?? 0);
  check("transition de page jouée à la navigation", anim > 0);
  await p.waitForTimeout(600);
  // tilt
  const tile = p.locator("[data-tilt]").first(); await tile.scrollIntoViewIfNeeded(); await p.waitForTimeout(500);
  const box = await tile.boundingBox();
  await p.mouse.move(box.x + box.width * 0.8, box.y + box.height * 0.25, { steps: 6 }); await p.waitForTimeout(200);
  const tilt = await tile.evaluate((e) => ({ on: e.hasAttribute("data-tilting"), tx: e.style.getPropertyValue("--tx"), tr: getComputedStyle(e).transform }));
  check("survol produit : la carte s'incline vers le pointeur", tilt.on && Number(tilt.tx) > 0.2 && tilt.tr !== "none", JSON.stringify(tilt));
  await p.screenshot({ path: `${out}/shop_tilt.png` });
  await p.mouse.move(5, 5); await p.waitForTimeout(100);
  check("la carte se redresse quand le pointeur part", !(await tile.evaluate((e) => e.hasAttribute("data-tilting"))));
  // filter chip
  await p.getByRole("button", { name: "Sour", exact: true }).click(); await p.waitForTimeout(80);
  check("filtre : animation de sélection", (await p.getByRole("button", { name: "Sour", exact: true }).evaluate((e) => e.getAnimations().length)) > 0);
  // favourite burst
  await p.waitForTimeout(500);
  const fav = p.getByRole("button", { name: /Ajouter aux favoris/ }).first();
  await fav.click(); await p.waitForTimeout(120);
  const layers = await p.evaluate(() => [...document.body.children].filter((e) => e.getAttribute("aria-hidden") === "true" && e.style.position === "fixed").length);
  check("favori : éclat de cœurs", layers > 0);
  await p.waitForTimeout(1100);
  const left = await p.evaluate(() => [...document.body.children].filter((e) => e.getAttribute("aria-hidden") === "true" && e.style.position === "fixed").length);
  check("les éclats sont retirés de la page après l'effet", left === 0, String(left));
  // add to cart -> badge bump + still counted
  await p.getByRole("button", { name: /Ajouter : ELYA Sour Blast/ }).click(); await p.waitForTimeout(900);
  const badge = await p.locator("[data-cart-button] span.tabular-nums");
  check("panier : compteur à 1 et animé", (await badge.textContent()) === "1" && (await badge.evaluate((e) => e.classList.contains("fx-bump"))));
  await p.locator("[data-cart-button]").click(); await p.waitForTimeout(200);
  check("tiroir panier : lignes animées à l'ouverture", (await p.locator(".drawer-item").first().evaluate((e) => e.getAnimations().length)) > 0);
  await p.keyboard.press("Escape");
  // scroll shadow
  await p.evaluate(() => window.scrollTo(0, 400)); await p.waitForTimeout(100);
  check("en-tête : ombre au défilement", await p.evaluate(() => getComputedStyle(document.querySelector(".site-header")).boxShadow !== "none"));
  // FAQ search
  await p.goto(`${BASE}/fr/faq`, { waitUntil: "networkidle" });
  await p.getByPlaceholder("Chercher une question").fill("livraison");
  await p.waitForTimeout(150);
  const n = await p.locator("details.faq").count();
  check("FAQ : la recherche filtre les questions", n > 0 && n < 13, String(n));
  await p.getByPlaceholder("Chercher une question").fill("zzzz");
  check("FAQ : message quand rien ne correspond", await p.getByText("Aucune question ne correspond.").isVisible());
  // table of contents jump: sections skipped above must not stay invisible
  await p.goto(`${BASE}/fr/cgv`, { waitUntil: "networkidle" });
  await p.getByRole("link", { name: "10. Réclamations, médiation et droit applicable" }).click(); await p.waitForTimeout(700);
  await p.evaluate(() => window.scrollTo(0, 600)); await p.waitForTimeout(700);
  const stuck = await p.evaluate(() => [...document.querySelectorAll("section[data-reveal]")].filter((e) => !e.hasAttribute("data-shown")).length);
  check("sommaire : après un saut d'ancre, les sections au-dessus sont bien visibles", stuck === 0, String(stuck));
  // language switch on a legal page
  await p.getByRole("link", { name: /English/ }).click(); await p.waitForURL("**/en/terms");
  check("changement de langue : /fr/cgv → /en/terms", (await p.locator("h1").textContent()).includes("Terms of sale"));
  const todos = await p.locator("[data-todo]").count();
  check("CGV : champs « To be completed » visibles", todos >= 8, String(todos));
}

// 4. Performance: layout shifts and long tasks on the home page, mobile with a 4x slower CPU.
for (const [label, opts, cpu] of [["desktop", { viewport: { width: 1440, height: 900 } }, 1], ["mobile, CPU ×4 plus lent", { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }, 4]]) {
  const ctx = await b.newContext(opts); const p = await ctx.newPage(); watch(p);
  const cdp = await ctx.newCDPSession(p); await cdp.send("Emulation.setCPUThrottlingRate", { rate: cpu });
  await p.addInitScript(() => {
    window.__cls = 0; window.__long = [];
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: "layout-shift", buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__long.push(Math.round(e.duration)); }).observe({ type: "longtask", buffered: true });
  });
  await p.goto(`${BASE}/fr`, { waitUntil: "networkidle" }); await p.waitForTimeout(1800);
  await p.evaluate(async () => { window.__long = []; for (let y = 0; y < document.body.scrollHeight; y += 120) { window.scrollTo(0, y); await new Promise((r) => requestAnimationFrame(() => r())); } });
  await p.waitForTimeout(600);
  const m = await p.evaluate(() => ({ cls: window.__cls, longDuringScroll: window.__long }));
  const worst = Math.max(0, ...m.longDuringScroll);
  check(`performances ${label} : CLS ${m.cls.toFixed(3)}, plus longue tâche pendant le défilement ${worst} ms`, m.cls < 0.1 && worst < 200, JSON.stringify(m.longDuringScroll));
}

console.log(`${res.filter(Boolean).length}/${res.length} ; erreurs JS : ${errs.length ? errs.join(" | ") : "aucune"}`);
await b.close();
