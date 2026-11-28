// Real browser checks of the purchase flow on the preview build.
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
import fs from "node:fs";
const BASE = "http://localhost:4173";
const out = process.argv[2] ?? "/home/claude/elya/shots"; fs.mkdirSync(out, { recursive: true });
const results = [];
const check = (name, ok, detail = "") => { results.push({ name, ok, detail }); console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? "  (" + detail + ")" : ""}`); };
const browser = await chromium.launch();
const errors = [];

// Desktop flow
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto(`${BASE}/fr/boutique`, { waitUntil: "networkidle" });
  const badge = page.locator("[data-cart-button] span.tabular-nums");
  check("panier vide au départ", (await badge.textContent()) === "0");

  await page.getByRole("button", { name: /Ajouter : ELYA Gummies/ }).click();
  await page.getByRole("button", { name: /Ajouter : ELYA Gummies/ }).click();
  await page.getByRole("button", { name: /Ajouter : ELYA Extreme/ }).click();
  await page.waitForTimeout(900);
  check("compteur après 3 ajouts", (await badge.textContent()) === "3", await badge.textContent());
  check("notification d'ajout annoncée", (await page.getByRole("status").textContent()).includes("Ajouté au panier"));

  await page.locator("[data-cart-button]").click();
  const dialog = page.getByRole("dialog", { name: "Ton panier" });
  await dialog.waitFor();
  const text = (await dialog.textContent()).replace(/\s/g, " ");
  check("sous-total 2×2,90 + 3,50 = 9,30 €", text.includes("9,30 €"), "");
  check("livraison 3,90 € sous 35 €", text.includes("3,90 €"));
  check("total 13,20 €", text.includes("13,20 €"));
  check("reste avant livraison offerte 25,70 €", text.includes("25,70 €"));
  await page.screenshot({ path: `${out}/desktop_panier.png` });

  // raise Extreme to 9 -> 2*2,90 + 9*3,50 = 37,30 -> free standard delivery
  const plus = dialog.getByRole("button", { name: "Ajouter un" }).nth(1);
  for (let i = 0; i < 8; i++) await plus.click();
  const text2 = (await dialog.textContent()).replace(/\s/g, " ");
  check("seuil 35 € franchi : livraison offerte", text2.includes("Livraison standard offerte.") && text2.includes("Offerte"));
  check("total 37,30 €", text2.includes("37,30 €"));
  await page.waitForTimeout(700);
  check("barre de progression à 100 %", (await dialog.getByRole("progressbar").getAttribute("aria-valuenow")) === "100");
  await page.screenshot({ path: `${out}/desktop_panier_offert.png` });

  await page.keyboard.press("Escape");
  check("Échap ferme le panier", await dialog.isHidden());

  await page.reload({ waitUntil: "networkidle" });
  await page.waitForTimeout(300);
  check("panier conservé après rechargement", (await badge.textContent()) === "11", await badge.textContent());

  // search + suggestions
  const search = page.getByRole("combobox", { name: "Rechercher" });
  await search.fill("acidule");
  await page.waitForTimeout(200);
  const sugg = await page.getByRole("listbox").textContent();
  check("suggestions sans accents : 'acidule' trouve Rings", sugg.includes("Rings"));
  await search.press("Enter");
  await page.waitForTimeout(300);
  check("recherche reflétée dans l'URL", page.url().includes("q=acidule"));
  await page.screenshot({ path: `${out}/desktop_recherche.png` });
  await page.getByRole("button", { name: "Effacer les filtres" }).first().click();
  await page.getByRole("button", { name: "Sour", exact: true }).click();
  await page.waitForTimeout(300);
  check("filtre Sour : 3 produits", (await page.getByText(/^3 produits$/).count()) === 1);
  await page.locator("select").selectOption("price-desc");
  await page.waitForTimeout(200);
  const firstTile = await page.locator("article h3").first().textContent();
  check("tri prix décroissant : Extreme en premier", firstTile.trim() === "Extreme", firstTile);

  // product page + favourites + language
  await page.locator("article h3 a").first().click();
  await page.waitForTimeout(400);
  check("navigation vers la fiche Extreme", page.url().endsWith("/fr/produits/extreme"));
  await page.getByRole("button", { name: /Ajouter aux favoris : ELYA Extreme/ }).first().click();
  check("favori enregistré", (await page.getByRole("link", { name: /Favoris \(1\)/ }).count()) === 1);
  await page.getByRole("button", { name: "Verso" }).click();
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${out}/desktop_fiche_verso.png` });
  await page.getByRole("link", { name: /Langue/ }).click();
  await page.waitForTimeout(300);
  check("bascule en anglais avec URL traduite", page.url().endsWith("/en/products/extreme"));
  check("textes en anglais", (await page.getByRole("button", { name: "Add to bag" }).count()) === 1);
  await page.screenshot({ path: `${out}/desktop_fiche_en.png` });
  await ctx.close();
}

// Mobile flow
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(`${BASE}/fr`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Ouvrir le menu" }).click();
  const menu = page.getByRole("dialog", { name: "Menu" });
  await menu.waitFor();
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${out}/mobile_menu.png` });
  await menu.getByRole("link", { name: "Boutique" }).click();
  await page.waitForTimeout(400);
  check("menu mobile mène à la boutique et se ferme", page.url().endsWith("/fr/boutique") && (await menu.isHidden()));
  await page.getByRole("button", { name: /Ajouter : ELYA Sour Blast/ }).click();
  await page.waitForTimeout(900);
  await page.locator("[data-cart-button]").click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${out}/mobile_panier.png` });
  check("panier mobile ouvert avec Sour Blast", (await page.getByRole("dialog", { name: "Ton panier" }).textContent()).includes("Sour Blast"));
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check("pas de débordement horizontal sur mobile", overflow <= 0, `${overflow}px`);
  await ctx.close();
}
await browser.close();
const failed = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - failed}/${results.length} vérifications réussies; erreurs JS: ${errors.length ? errors.join(" | ") : "aucune"}`);
fs.writeFileSync(`${out}/e2e-results.json`, JSON.stringify({ results, errors }, null, 1));
