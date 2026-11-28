import { test } from "node:test";
import assert from "node:assert/strict";
import { normalize, queryProducts, relatedProducts, suggest } from "@/domain/search";
import { getDictionary } from "@/i18n/dictionaries";
import { href, matchRoute, switchLocalePath } from "@/i18n/routes";
import { products, productsBySlug } from "@/content/products";

const labels = getDictionary("fr").categories;

test("normalize removes accents and punctuation", () => {
  assert.equal(normalize("  Épicé, ACIDULÉ!! "), "epice acidule");
});

test("search ignores accents and matches tags", () => {
  const r = queryProducts({ q: "acidule" }, "fr", labels).map((p) => p.slug);
  assert.ok(r.includes("rings"));
  assert.ok(queryProducts({ q: "ourson" }, "fr", labels).some((p) => p.slug === "bears"));
});

test("name matches rank first", () => {
  assert.equal(queryProducts({ q: "sour" }, "fr", labels)[0]?.slug, "sour-blast");
  assert.equal(suggest("cru", "fr", labels)[0]?.slug, "crunch");
});

test("every query word must match", () => {
  assert.deepEqual(queryProducts({ q: "chocolat xyz" }, "fr", labels), []);
});

test("category, max price and sort combine", () => {
  const r = queryProducts({ category: "sour", maxPriceCents: 320, sort: "price-asc" }, "fr", labels).map((p) => p.slug);
  assert.deepEqual(r, ["sour-blast", "sour-strips"]);
  const desc = queryProducts({ sort: "price-desc" }, "en", labels);
  assert.equal(desc[0]?.priceCents, 390);
  assert.equal(desc.at(-1)?.priceCents, 290);
  assert.equal(queryProducts({}, "fr", labels).length, 8);
});

test("related products prefer the same category", () => {
  const r = relatedProducts(productsBySlug["sour-blast"]);
  assert.equal(r.length, 3);
  assert.equal(r[0]?.category, "sour");
  assert.ok(!r.some((p) => p.slug === "sour-blast"));
});

test("catalogue matches the brief", () => {
  const expected: Record<string, [number, number]> = {
    gummies: [290, 120], rings: [290, 120], bears: [290, 120], "choco-bites": [390, 130],
    crunch: [390, 130], "sour-blast": [320, 120], "sour-strips": [320, 120], extreme: [350, 150],
  };
  assert.equal(products.length, 8);
  for (const p of products) assert.deepEqual([p.priceCents, p.weightGrams], expected[p.slug], p.slug);
});

test("localized routes round-trip", () => {
  assert.equal(href("fr", "shop"), "/fr/boutique");
  assert.equal(href("en", "product", "rings"), "/en/products/rings");
  assert.equal(switchLocalePath("/fr/produits/rings", "en"), "/en/products/rings");
  assert.equal(switchLocalePath("/en/shop", "fr"), "/fr/boutique");
  assert.deepEqual(matchRoute("/en/products/extreme"), { locale: "en", route: "product", param: "extreme" });
  assert.equal(matchRoute("/fr").route, "home");
});
