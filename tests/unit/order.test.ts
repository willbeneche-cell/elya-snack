import { test } from "node:test";
import assert from "node:assert/strict";
import { createOrder, DEMO_CONTACT, EMPTY_CONTACT, makeOrderId, ORDER_ID_PATTERN, parseStoredOrders, trackingState, validateContact } from "@/domain/order";

const NOW = Date.UTC(2026, 10, 28, 12, 0, 0);

test("order numbers look like ELY-2026-XXXXXX and avoid ambiguous characters", () => {
  for (let i = 0; i < 200; i++) assert.match(makeOrderId(NOW), ORDER_ID_PATTERN);
  assert.equal(makeOrderId(NOW, () => 0), "ELY-2026-AAAAAA");
  assert.doesNotMatch(makeOrderId(NOW, () => 0.999).slice(-6), /[01IO]/);
});

test("the contact form requires every field and checks the e-mail", () => {
  const errors = validateContact(EMPTY_CONTACT);
  assert.deepEqual(Object.keys(errors).sort(), ["address", "city", "email", "firstName", "lastName", "postcode"]);
  assert.deepEqual(validateContact(DEMO_CONTACT), {});
  assert.equal(validateContact({ ...DEMO_CONTACT, email: "alex@" }).email, "email");
  assert.equal(validateContact({ ...DEMO_CONTACT, postcode: "#" }).postcode, "postcode");
});

test("an order keeps the bag and totals but never the contact details", () => {
  const order = createOrder([{ slug: "gummies", qty: 2 }], [], "express", NOW, () => 0.5);
  assert.equal(order.totals.subtotalCents, 580);
  assert.equal(order.totals.shippingCents, 590);
  assert.equal(order.totals.totalCents, 1170);
  const json = JSON.stringify(order);
  assert.deepEqual(Object.keys(order).sort(), ["boxes", "createdAt", "id", "lines", "method", "totals", "v"]);
  for (const value of [DEMO_CONTACT.lastName, DEMO_CONTACT.email, DEMO_CONTACT.address, DEMO_CONTACT.city]) assert.ok(!json.includes(value), `leaked ${value}`);
});

test("free standard shipping applies from 35 €, express is always paid", () => {
  const lines = [{ slug: "extreme" as const, qty: 10 }];
  assert.equal(createOrder(lines, [], "standard", NOW).totals.shippingCents, 0);
  assert.equal(createOrder(lines, [], "express", NOW).totals.shippingCents, 590);
});

test("simulated tracking moves forward with time", () => {
  assert.equal(trackingState(NOW, NOW).current, "received");
  assert.equal(trackingState(NOW, NOW + 90_000).current, "preparing");
  assert.equal(trackingState(NOW, NOW + 4 * 60_000).current, "shipped");
  const end = trackingState(NOW, NOW + 60 * 60_000);
  assert.equal(end.current, "delivered");
  assert.ok(end.done);
  assert.equal(trackingState(NOW, NOW - 5000).current, "received");
});

test("stored orders are validated and their totals recomputed", () => {
  const good = createOrder([{ slug: "rings", qty: 1 }], [], "standard", NOW);
  const tampered = { ...good, totals: { ...good.totals, totalCents: 1 } };
  const parsed = parseStoredOrders([tampered, { v: 1, id: "nope", createdAt: NOW, lines: [] }, null, "x"]);
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0]!.totals.totalCents, 290 + 390);
  assert.deepEqual(parseStoredOrders("garbage"), []);
});
