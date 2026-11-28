import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
const out = process.argv[2] ?? "/home/claude/elya/shots";
const BASE = "http://localhost:4173";
const res = []; const check = (n, ok, d = "") => { res.push(ok); console.log(`${ok ? "PASS" : "FAIL"}  ${n}${d ? "  (" + d + ")" : ""}`); };
const b = await chromium.launch(); const errs = []; const requests = [];
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
page.on("pageerror", (e) => errs.push(e.message)); page.on("console", (m) => m.type() === "error" && errs.push(m.text()));
page.on("request", (r) => { if (["POST", "PUT", "PATCH"].includes(r.method()) || !r.url().startsWith(BASE)) requests.push(`${r.method()} ${r.url()}`); });

// empty bag
await page.goto(`${BASE}/fr/commande`, { waitUntil: "networkidle" });
check("panier vide : message et lien boutique", (await page.getByText("Rien à commander").count()) === 1);

// fill the bag: 2 Gummies + Starter box
await page.goto(`${BASE}/fr/produits/gummies`, { waitUntil: "networkidle" });
await page.getByRole("button", { name: /Ajouter au panier/ }).first().click();
await page.keyboard.press("Escape").catch(() => {});
await page.goto(`${BASE}/fr/box`, { waitUntil: "networkidle" });
await page.getByRole("button", { name: "Ajouter au panier" }).first().click();
const drawer = page.getByRole("dialog", { name: "Ton panier" }); await drawer.waitFor();
await drawer.getByRole("link", { name: "Commander" }).click();
await page.waitForURL("**/fr/commande"); await page.waitForTimeout(300);
check("le panier mène au tunnel et se ferme", (await page.getByRole("dialog", { name: "Ton panier" }).count()) === 0);
check("bandeau commande de démonstration visible", await page.getByText("Commande de démonstration.").isVisible());
await page.screenshot({ path: `${out}/checkout_1_empty_form.png` });

// step 1 validation
await page.getByRole("button", { name: "Continuer vers la livraison" }).click();
check("erreurs : 6 champs à corriger", await page.getByText("6 champs à corriger.").isVisible());
check("focus sur le premier champ en erreur", await page.evaluate(() => document.activeElement?.id === "co-firstName"));
check("aria-invalid posé", (await page.locator('[aria-invalid="true"]').count()) === 6);
await page.screenshot({ path: `${out}/checkout_1_errors.png` });
await page.getByLabel("E-mail").fill("pas-un-mail");
await page.getByRole("button", { name: "Remplir avec des données fictives" }).click();
check("données fictives remplies, erreurs effacées", (await page.getByLabel("E-mail").inputValue()) === "alex.demo@example.com" && (await page.locator('[aria-invalid="true"]').count()) === 0);
await page.getByRole("button", { name: "Continuer vers la livraison" }).click();

// step 2
await page.waitForTimeout(500);
check("étape 2 ouverte, focus sur son titre", await page.evaluate(() => document.activeElement?.id === "co-step-2"));
// subtotal: 2,90 (gummies) + 11,30 (starter) = 14,20 -> standard 3,90
const aside = page.locator("aside[aria-labelledby=co-summary]");
let sum = (await aside.textContent()).replace(/\s/g, " ");
check("récap : 14,20 € + 3,90 € = 18,10 €", sum.includes("14,20 €") && sum.includes("3,90 €") && sum.includes("18,10 €"), sum.slice(-90));
await page.getByRole("radio", { name: /Express/ }).check();
sum = (await aside.textContent()).replace(/\s/g, " ");
check("express : 14,20 € + 5,90 € = 20,10 €", sum.includes("5,90 €") && sum.includes("20,10 €"));
await page.screenshot({ path: `${out}/checkout_2_shipping.png` });
await page.getByRole("button", { name: "Continuer vers la vérification" }).click(); await page.waitForTimeout(500);

// step 3
check("résumé étape 1 : coordonnées fictives reprises", (await page.locator("#co-step-1").locator("xpath=../..").textContent()).includes("alex.demo@example.com"));
check("aucun champ de carte bancaire", (await page.locator('input[autocomplete^="cc-"], input[name*="card" i]').count()) === 0);
await page.getByRole("button", { name: "Valider la commande fictive" }).click();
check("case de confirmation obligatoire", await page.getByText("Coche cette case pour valider la commande fictive.").isVisible());
await page.screenshot({ path: `${out}/checkout_3_review.png` });
await page.getByLabel(/J'ai compris que cette commande est fictive/).check();
await page.getByRole("button", { name: "Valider la commande fictive" }).click();
await page.waitForURL("**/fr/suivi?**"); await page.waitForTimeout(500);
const id = (await page.locator("[data-order-id]").textContent()).trim();
check("numéro ELY-2026-XXXXXX", /^ELY-2026-[A-Z2-9]{6}$/.test(id), id);
check("message de remerciement", await page.getByText("Merci ! Commande fictive validée.").isVisible());
check("étape « Commande reçue » en cours", (await page.locator('[aria-current="step"]').textContent()).includes("Commande reçue"));
const trackSum = (await page.locator("section[aria-labelledby=tr-contents]").textContent()).replace(/\s/g, " ");
check("suivi : total 20,10 € express", trackSum.includes("20,10 €") && trackSum.includes("Livraison express"));
check("panier vidé (compteur 0)", (await page.locator("[data-cart-button] span.tabular-nums").textContent()) === "0");
const stored = await page.evaluate(() => JSON.stringify(Object.fromEntries(Object.entries(localStorage))));
check("aucune donnée personnelle dans localStorage", !/alex|example\.com|Démo|Ville/.test(stored), stored.length + " octets");
check("aucune requête sortante ni envoi de formulaire", requests.length === 0, requests.join(", "));
await page.screenshot({ path: `${out}/tracking_desktop.png`, fullPage: true });

// simulated time: 4 minutes later -> shipped
await page.evaluate(() => { const o = JSON.parse(localStorage.getItem("elya:v1:orders")); o[0].createdAt -= 4 * 60_000; localStorage.setItem("elya:v1:orders", JSON.stringify(o)); });
await page.reload({ waitUntil: "networkidle" }); await page.waitForTimeout(400);
check("4 min plus tard : « Expédiée »", (await page.locator('[aria-current="step"]').textContent()).includes("Expédiée"));
// list
await page.goto(`${BASE}/fr/suivi`, { waitUntil: "networkidle" }); await page.waitForTimeout(300);
check("liste des commandes fictives", (await page.getByText(id, { exact: true }).count()) === 1);
await page.goto(`${BASE}/fr/suivi?commande=ELY-2026-ZZZZZZ`, { waitUntil: "networkidle" }); await page.waitForTimeout(300);
check("commande inconnue : message clair", await page.getByText(/n'est pas dans ce navigateur/).isVisible());

// English + mobile
const m = await (await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })).newPage();
m.on("pageerror", (e) => errs.push(e.message));
await m.goto(`${BASE}/en/products/sour-blast`, { waitUntil: "networkidle" });
await m.getByRole("button", { name: /Add to bag/ }).first().click();
await m.goto(`${BASE}/en/checkout`, { waitUntil: "networkidle" }); await m.waitForTimeout(300);
check("EN : /en/checkout fonctionne", await m.getByText("Demo checkout.").isVisible());
await m.screenshot({ path: `${out}/checkout_mobile_en.png` });
console.log("mobile overflow:", await m.evaluate(() => document.documentElement.scrollWidth - innerWidth));
console.log(`${res.filter(Boolean).length}/${res.length} ; erreurs JS: ${errs.length ? errs.join(" | ") : "aucune"}`);
await b.close();
