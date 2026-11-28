import { test } from "node:test";
import assert from "node:assert/strict";
import { addLine, computeTotals, parseStoredCart, removeLine, setLineQty, SHIPPING, MAX_QTY } from "@/domain/cart";
import { formatPrice, pricePerKgCents } from "@/domain/money";

test("adding the same product twice merges the line", () => {
  let lines = addLine([], "gummies");
  lines = addLine(lines, "gummies", 2);
  assert.deepEqual(lines, [{ slug: "gummies", qty: 3 }]);
});

test("quantities are clamped between 1 and 99", () => {
  const lines = addLine([], "rings", 500);
  assert.equal(lines[0]?.qty, MAX_QTY);
  assert.deepEqual(setLineQty(lines, "rings", 0), []);
  assert.equal(setLineQty(lines, "rings", 2.7)[0]?.qty, 2);
});

test("removing a line keeps the others", () => {
  const lines = addLine(addLine([], "rings"), "extreme");
  assert.deepEqual(removeLine(lines, "rings"), [{ slug: "extreme", qty: 1 }]);
});

test("empty cart costs nothing, not even delivery", () => {
  const t = computeTotals([]);
  assert.equal(t.totalCents, 0);
  assert.equal(t.shippingCents, 0);
  assert.equal(t.freeShippingRemainingCents, SHIPPING.freeStandardFromCents);
});

test("standard delivery is 3,90 € under 35 €", () => {
  const t = computeTotals([{ slug: "gummies", qty: 2 }]); // 5,80 €
  assert.equal(t.subtotalCents, 580);
  assert.equal(t.shippingCents, 390);
  assert.equal(t.totalCents, 970);
  assert.equal(t.freeShippingRemainingCents, 2920);
});

test("standard delivery is free from exactly 35 €", () => {
  // 7 x 3,90 + 1 x 3,20 + 1 x 3,50 = 27,30 + 3,20 + 3,50 = 34,00 -> not free
  const under = computeTotals([{ slug: "crunch", qty: 7 }, { slug: "sour-blast", qty: 1 }, { slug: "extreme", qty: 1 }]);
  assert.equal(under.subtotalCents, 3400);
  assert.equal(under.shippingCents, 390);
  // 10 x 3,50 = 35,00 -> free
  const exact = computeTotals([{ slug: "extreme", qty: 10 }]);
  assert.equal(exact.subtotalCents, 3500);
  assert.equal(exact.shippingCents, 0);
  assert.equal(exact.freeShippingProgress, 1);
  assert.equal(exact.freeShippingRemainingCents, 0);
});

test("express always costs 5,90 €", () => {
  assert.equal(computeTotals([{ slug: "gummies", qty: 1 }], "express").shippingCents, 590);
  assert.equal(computeTotals([{ slug: "extreme", qty: 20 }], "express").shippingCents, 590);
});

test("stored cart: wrong shape is rejected, bad lines are dropped", () => {
  assert.equal(parseStoredCart(null), null);
  assert.equal(parseStoredCart({ v: 2, lines: [] }), null);
  assert.deepEqual(
    parseStoredCart({
      v: 1,
      lines: [
        { slug: "gummies", qty: 2 },
        { slug: "unknown", qty: 1 },
        { slug: "rings", qty: -3 },
        { slug: "bears", qty: 1.5 },
        { slug: "gummies", qty: 4 },
        { slug: "extreme", qty: 300 },
      ],
    }),
    [
      { slug: "gummies", qty: 2 },
      { slug: "extreme", qty: 99 },
    ],
  );
});

test("prices are formatted per language", () => {
  // Intl uses a narrow no-break space in French
  assert.equal(formatPrice(290, "fr").replace(/\s/g, " "), "2,90 €");
  assert.equal(formatPrice(290, "en"), "€2.90");
  assert.equal(pricePerKgCents(290, 120), 2417);
});
