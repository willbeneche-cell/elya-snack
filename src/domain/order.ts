import { computeTotals, parseStoredBoxes, parseStoredCart, type BoxLine, type CartLine, type CartTotals, type ShippingMethod } from "./cart";

/**
 * Demo orders. Nothing here is ever sent anywhere: an order is a local record
 * of what was in the bag. Contact details are NOT part of it on purpose.
 */
export type OrderRecord = {
  v: 1;
  id: string;
  createdAt: number;
  method: ShippingMethod;
  lines: CartLine[];
  boxes: BoxLine[];
  totals: CartTotals;
};

export type ContactForm = {
  firstName: string;
  lastName: string;
  email: string;
  address: string;
  postcode: string;
  city: string;
  country: string;
};

export const EMPTY_CONTACT: ContactForm = { firstName: "", lastName: "", email: "", address: "", postcode: "", city: "", country: "FR" };

/** Obviously fake identity for the "fill with demo data" button. example.com is reserved for documentation. */
export const DEMO_CONTACT: ContactForm = {
  firstName: "Alex",
  lastName: "Démo",
  email: "alex.demo@example.com",
  address: "1 rue de la Démo",
  postcode: "00000",
  city: "Ville-Démo",
  country: "FR",
};

export const COUNTRIES = ["FR", "BE", "CH", "LU", "OTHER"] as const;

export type ContactErrors = Partial<Record<keyof ContactForm, "required" | "email" | "postcode">>;

export function validateContact(form: ContactForm): ContactErrors {
  const errors: ContactErrors = {};
  for (const key of ["firstName", "lastName", "email", "address", "postcode", "city"] as const) {
    if (!form[key].trim()) errors[key] = "required";
  }
  if (!errors.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errors.email = "email";
  if (!errors.postcode && !/^[A-Za-z0-9 -]{3,10}$/.test(form.postcode.trim())) errors.postcode = "postcode";
  return errors;
}

// No 0/O/1/I so the number reads well out loud.
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function makeOrderId(now: number, random: () => number = Math.random): string {
  let code = "";
  for (let i = 0; i < 6; i++) code += ALPHABET[Math.floor(random() * ALPHABET.length)];
  return `ELY-${new Date(now).getUTCFullYear()}-${code}`;
}

export const ORDER_ID_PATTERN = /^ELY-\d{4}-[A-Z2-9]{6}$/;

export function createOrder(lines: readonly CartLine[], boxes: readonly BoxLine[], method: ShippingMethod, now: number, random?: () => number): OrderRecord {
  return {
    v: 1,
    id: makeOrderId(now, random),
    createdAt: now,
    method,
    lines: lines.map((l) => ({ ...l })),
    boxes: boxes.map((b) => ({ ...b, slots: [...b.slots] })),
    totals: computeTotals(lines, method, boxes),
  };
}

/**
 * Simulated tracking. The demo runs on a compressed clock so the whole journey
 * can be watched in a few minutes.
 */
export const TRACKING_STEPS = ["received", "preparing", "shipped", "delivered"] as const;
export type TrackingStep = (typeof TRACKING_STEPS)[number];
const STEP_AT_MS: Record<TrackingStep, number> = { received: 0, preparing: 60_000, shipped: 3 * 60_000, delivered: 6 * 60_000 };

export function trackingState(createdAt: number, now: number): { current: TrackingStep; reachedAt: Record<TrackingStep, number>; done: boolean } {
  const elapsed = Math.max(0, now - createdAt);
  let current: TrackingStep = "received";
  for (const step of TRACKING_STEPS) if (elapsed >= STEP_AT_MS[step]) current = step;
  const reachedAt = Object.fromEntries(TRACKING_STEPS.map((s) => [s, createdAt + STEP_AT_MS[s]])) as Record<TrackingStep, number>;
  return { current, reachedAt, done: current === "delivered" };
}

export const MAX_STORED_ORDERS = 10;

export function parseStoredOrders(raw: unknown): OrderRecord[] {
  if (!Array.isArray(raw)) return [];
  const out: OrderRecord[] = [];
  for (const o of raw) {
    if (!o || typeof o !== "object") continue;
    const r = o as Record<string, unknown>;
    if (r.v !== 1 || typeof r.id !== "string" || !ORDER_ID_PATTERN.test(r.id) || typeof r.createdAt !== "number") continue;
    const method: ShippingMethod = r.method === "express" ? "express" : "standard";
    const lines = parseStoredCart({ v: 1, lines: r.lines }) ?? [];
    const boxes = parseStoredBoxes({ boxes: r.boxes });
    if (lines.length === 0 && boxes.length === 0) continue;
    // Totals are recomputed rather than trusted from storage.
    out.push({ v: 1, id: r.id, createdAt: r.createdAt, method, lines, boxes, totals: computeTotals(lines, method, boxes) });
  }
  return out.slice(0, MAX_STORED_ORDERS);
}
