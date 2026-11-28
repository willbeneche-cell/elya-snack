import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
const out = process.argv[2] ?? "/home/claude/elya/shots";
const res = []; const check = (n, ok, d = "") => { res.push(ok); console.log(`${ok ? "PASS" : "FAIL"}  ${n}${d ? "  (" + d + ")" : ""}`); };
const b = await chromium.launch(); const errs = [];
const page = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
page.on("pageerror", (e) => errs.push(e.message)); page.on("console", (m) => m.type() === "error" && errs.push(m.text()));
await page.goto("http://localhost:4173/fr/box", { waitUntil: "networkidle" }); await page.waitForTimeout(400);
await page.screenshot({ path: `${out}/box_desktop_top.png` });
// ready-made box
await page.getByRole("button", { name: "Ajouter au panier" }).first().click();
const drawer = page.getByRole("dialog", { name: "Ton panier" }); await drawer.waitFor();
const d1 = (await drawer.textContent()).replace(/\s/g, " ");
check("box Starter ajoutée, prix 11,30 €", d1.includes("ELYA BOX Mini") && d1.includes("11,30 €"));
await page.keyboard.press("Escape");
// custom box: mini, 4 pouches
await page.getByRole("radio", { name: /Mini/ }).click();
await page.getByRole("button", { name: "Vider la box" }).click().catch(() => {});
const add = (name) => page.getByRole("button", { name: `Ajouter un : ELYA ${name}` }).click();
await add("Extreme"); await add("Extreme"); await add("Crunch");
const addBtn = page.getByRole("button", { name: "Ajouter la box au panier" });
check("bouton désactivé tant que la box n'est pas pleine", await addBtn.isDisabled());
await add("Gummies");
check("box complète : 4/4", (await page.getByText("4/4").count()) === 1);
check("plus possible quand la box est pleine", await page.getByRole("button", { name: "Ajouter un : ELYA Rings" }).isDisabled());
// 3,50 x 2 + 3,90 + 2,90 = 13,80 ; -5 % = 0,69 ; 13,11
const summary = (await page.locator("section[aria-labelledby=builder-title] dl").textContent()).replace(/\s/g, " ");
check("prix en direct : 13,80 € - 0,69 € = 13,11 €", summary.includes("13,80 €") && summary.includes("0,69 €") && summary.includes("13,11 €"), summary);
check("composition dans l'URL (lien de partage)", page.url().includes("box=") && page.url().includes("size=mini"), page.url());
await page.screenshot({ path: `${out}/box_desktop_builder.png`, fullPage: false });
await page.locator("#builder-title").scrollIntoViewIfNeeded();
await page.screenshot({ path: `${out}/box_desktop_builder.png` });
// shrink: classic -> mini keeps first pouches
await addBtn.click(); await drawer.waitFor();
const d2 = (await drawer.textContent()).replace(/\s/g, " ");
check("2 box dans le panier, total 11,30 + 13,11 + 3,90 = 28,31 €", d2.includes("28,31 €"), "");
await page.waitForTimeout(600); await page.screenshot({ path: `${out}/box_cart.png` });
await page.reload({ waitUntil: "networkidle" }); await page.waitForTimeout(300);
check("box conservées après rechargement (compteur 2)", (await page.locator("[data-cart-button] span.tabular-nums").textContent()) === "2");
// share link opens the same box
const shared = await (await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true })).newPage();
await shared.goto("http://localhost:4173/fr/box?size=classic&box=sour-blast:3,extreme:5", { waitUntil: "networkidle" }); await shared.waitForTimeout(300);
check("lien partagé : box recomposée (8/8)", (await shared.getByText("8/8").count()) === 1);
await shared.locator("#builder-title").scrollIntoViewIfNeeded(); await shared.waitForTimeout(200);
await shared.screenshot({ path: `${out}/box_mobile.png` });
console.log("mobile overflow:", await shared.evaluate(() => document.documentElement.scrollWidth - innerWidth));
console.log(`${res.filter(Boolean).length}/${res.length} ; erreurs JS: ${errs.length ? errs.join(" | ") : "aucune"}`);
await b.close();
