import { test } from "node:test";
import assert from "node:assert/strict";
import { countTodos, getFaq, getInfoPage, type InfoPageKey } from "@/content/info";
import { href, matchRoute, switchLocalePath } from "@/i18n/routes";

const keys: InfoPageKey[] = ["legal", "terms", "privacy", "cookies", "shipping"];

test("every practical page exists in both languages with the same sections", () => {
  for (const key of keys) {
    const fr = getInfoPage("fr", key);
    const en = getInfoPage("en", key);
    assert.ok(fr.sections.length > 0 && fr.sections.length === en.sections.length, key);
  }
});

test("company details are left as placeholders, never invented", () => {
  for (const locale of ["fr", "en"] as const) {
    const legal = getInfoPage(locale, "legal");
    assert.ok(countTodos(legal) >= 10, `${locale}: legal notice should list its missing details`);
    const text = JSON.stringify(legal);
    // No SIRET/SIREN-like number, phone number or street address slipped in.
    assert.doesNotMatch(text, /\b\d{9}\b|\b\d{14}\b|\b0\d(?:[ .]?\d{2}){4}\b/);
    assert.doesNotMatch(text, /@(?!example\.com)[a-z0-9-]+\.[a-z]{2,}/i);
  }
});

test("shipping figures match the cart rules", () => {
  const text = JSON.stringify(getInfoPage("fr", "shipping"));
  for (const figure of ["3,90 €", "35 €", "5,90 €"]) assert.ok(text.includes(figure), figure);
});

test("FAQ groups line up across languages", () => {
  assert.equal(getFaq("fr").length, getFaq("en").length);
  assert.deepEqual(getFaq("fr").map((g) => g.items.length), getFaq("en").map((g) => g.items.length));
});

test("new URLs are localized and switch language", () => {
  assert.equal(href("fr", "legal"), "/fr/mentions-legales");
  assert.equal(href("en", "legal"), "/en/legal-notice");
  assert.equal(href("en", "shipping"), "/en/shipping-returns");
  assert.equal(switchLocalePath("/fr/cgv", "en"), "/en/terms");
  assert.equal(switchLocalePath("/en/privacy", "fr"), "/fr/confidentialite");
  assert.equal(matchRoute("/en/terms").route, "terms");
  assert.equal(matchRoute("/fr/faq").route, "faq");
});
