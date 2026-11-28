import { test } from "node:test";
import assert from "node:assert/strict";
import { addToBox, BOX, boxPresets, decodeBox, encodeBox, isBoxComplete, priceBox, removeFromBox, resizeBox } from "@/domain/box";
import { addBoxLine, computeTotals, parseStoredBoxes, setBoxQty } from "@/domain/cart";

test("a box never takes more pouches than its size", () => {
  let slots = addToBox([], "gummies", "mini");
  for (let i = 0; i < 10; i++) slots = addToBox(slots, "rings", "mini");
  assert.equal(slots.length, 4);
  assert.ok(isBoxComplete(slots, "mini"));
});

test("removing takes out the last pouch of that product", () => {
  const slots = removeFromBox(["gummies", "rings", "gummies"], "gummies");
  assert.deepEqual(slots, ["gummies", "rings"]);
  assert.deepEqual(removeFromBox(["rings"], "extreme"), ["rings"]);
});

test("shrinking the box keeps the first pouches", () => {
  assert.deepEqual(resizeBox(["gummies", "rings", "bears", "crunch", "extreme"], "mini"), ["gummies", "rings", "bears", "crunch"]);
});

test("discounts: 5 %, 10 %, 15 %", () => {
  // Starter: 2,90 x 3 + 3,20 = 11,90 ; -5 % = 0,595 -> 0,60 ; total 11,30
  assert.deepEqual(priceBox(["gummies", "rings", "bears", "sour-blast"], "mini"), { itemsCents: 1190, discountCents: 60, totalCents: 1130 });
  // 8 x 3,90 = 31,20 ; -10 % = 3,12 ; total 28,08
  assert.deepEqual(priceBox(Array(8).fill("crunch"), "classic"), { itemsCents: 3120, discountCents: 312, totalCents: 2808 });
  assert.equal(BOX.mega.discountPct, 15);
});

test("every preset is a complete box", () => {
  for (const p of boxPresets) assert.ok(isBoxComplete(p.slots, p.size), p.id);
});

test("share links round-trip and reject junk", () => {
  const slots = ["sour-blast", "gummies", "sour-blast"] as const;
  const text = encodeBox([...slots]);
  assert.equal(text, "gummies:1,sour-blast:2");
  assert.deepEqual(decodeBox(text, "mini").sort(), [...slots].sort());
  assert.deepEqual(decodeBox("gummies:99,evil:3,rings:-1", "mini"), ["gummies", "gummies", "gummies", "gummies"]);
  assert.deepEqual(decodeBox(null, "mega"), []);
});

test("boxes count in the cart total and in the free delivery threshold", () => {
  const megaTotale = boxPresets.find((p) => p.id === "la-totale")!;
  const boxes = addBoxLine([], megaTotale.size, megaTotale.slots);
  const price = priceBox(megaTotale.slots, megaTotale.size).totalCents;
  const t = computeTotals([], "standard", boxes);
  assert.equal(t.subtotalCents, price);
  assert.equal(t.itemCount, 1);
  assert.equal(t.shippingCents, price >= 3500 ? 0 : 390);
  // same box twice merges, quantity 0 removes it
  const twice = addBoxLine(boxes, megaTotale.size, [...megaTotale.slots].reverse());
  assert.equal(twice.length, 1);
  assert.equal(twice[0]?.qty, 2);
  assert.deepEqual(setBoxQty(twice, twice[0]!.id, 0), []);
});

test("stored boxes: incomplete or unknown content is dropped", () => {
  const ok = { size: "mini", slots: ["gummies", "rings", "bears", "crunch"], qty: 2 };
  const parsed = parseStoredBoxes({ v: 1, lines: [], boxes: [ok, { size: "mini", slots: ["gummies"], qty: 1 }, { size: "huge", slots: [], qty: 1 }, { ...ok, slots: ["gummies", "rings", "bears", "poison"] }] });
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0]?.qty, 2);
  assert.deepEqual(parseStoredBoxes({ v: 1, lines: [] }), []);
});
