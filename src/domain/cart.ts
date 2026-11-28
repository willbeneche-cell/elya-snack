import { isProductSlug, productsBySlug, type ProductSlug } from "@/content/products";
import { BOX, encodeBox, isBoxSize, priceBox, type BoxSize } from "./box";

/** Pure cart logic. Amounts are integers in euro cents. */

export type CartLine = { slug: ProductSlug; qty: number };
/** A complete ELYA BOX in the cart. Same size and content = same line. */
export type BoxLine = { id: string; size: BoxSize; slots: ProductSlug[]; qty: number };

export const MAX_QTY = 99;
export const SHIPPING = {
  standardCents: 390,
  expressCents: 590,
  freeStandardFromCents: 3500,
} as const;

function clampQty(qty: number): number {
  if (!Number.isFinite(qty)) return 1;
  return Math.min(MAX_QTY, Math.max(1, Math.floor(qty)));
}

export function addLine(lines: readonly CartLine[], slug: ProductSlug, qty = 1): CartLine[] {
  const existing = lines.find((l) => l.slug === slug);
  if (existing) {
    return lines.map((l) => (l.slug === slug ? { ...l, qty: clampQty(l.qty + qty) } : l));
  }
  return [...lines, { slug, qty: clampQty(qty) }];
}

/** Setting a quantity of 0 or less removes the line. */
export function setLineQty(lines: readonly CartLine[], slug: ProductSlug, qty: number): CartLine[] {
  if (qty <= 0) return removeLine(lines, slug);
  return lines.map((l) => (l.slug === slug ? { ...l, qty: clampQty(qty) } : l));
}

export function removeLine(lines: readonly CartLine[], slug: ProductSlug): CartLine[] {
  return lines.filter((l) => l.slug !== slug);
}

export type ShippingMethod = "standard" | "express";

export type CartTotals = {
  itemCount: number;
  subtotalCents: number;
  shippingCents: number;
  totalCents: number;
  /** Amount still needed for free standard delivery (0 once reached). */
  freeShippingRemainingCents: number;
  /** 0..1, progress toward free standard delivery. */
  freeShippingProgress: number;
};

export function lineTotalCents(line: CartLine): number {
  return productsBySlug[line.slug].priceCents * line.qty;
}

/**
 * Standard delivery is free from 35 € of subtotal; express always costs 5,90 €.
 * An empty cart has no delivery fee.
 */
export function boxLineId(size: BoxSize, slots: readonly ProductSlug[]): string {
  return `${size}|${encodeBox(slots)}`;
}

export function addBoxLine(boxes: readonly BoxLine[], size: BoxSize, slots: readonly ProductSlug[], qty = 1): BoxLine[] {
  const id = boxLineId(size, slots);
  if (boxes.some((b) => b.id === id)) return boxes.map((b) => (b.id === id ? { ...b, qty: clampQty(b.qty + qty) } : b));
  return [...boxes, { id, size, slots: [...slots], qty: clampQty(qty) }];
}

export function setBoxQty(boxes: readonly BoxLine[], id: string, qty: number): BoxLine[] {
  if (qty <= 0) return boxes.filter((b) => b.id !== id);
  return boxes.map((b) => (b.id === id ? { ...b, qty: clampQty(qty) } : b));
}

export function boxLineTotalCents(box: BoxLine): number {
  return priceBox(box.slots, box.size).totalCents * box.qty;
}

export function computeTotals(lines: readonly CartLine[], method: ShippingMethod = "standard", boxes: readonly BoxLine[] = []): CartTotals {
  const itemCount = lines.reduce((n, l) => n + l.qty, 0) + boxes.reduce((n, b) => n + b.qty, 0);
  const subtotalCents = lines.reduce((sum, l) => sum + lineTotalCents(l), 0) + boxes.reduce((sum, b) => sum + boxLineTotalCents(b), 0);
  const freeReached = subtotalCents >= SHIPPING.freeStandardFromCents;
  let shippingCents = 0;
  if (itemCount > 0) {
    shippingCents = method === "express" ? SHIPPING.expressCents : freeReached ? 0 : SHIPPING.standardCents;
  }
  return {
    itemCount,
    subtotalCents,
    shippingCents,
    totalCents: subtotalCents + shippingCents,
    freeShippingRemainingCents: Math.max(0, SHIPPING.freeStandardFromCents - subtotalCents),
    freeShippingProgress: Math.min(1, subtotalCents / SHIPPING.freeStandardFromCents),
  };
}

/**
 * Validates data read from localStorage. Unknown products and invalid
 * quantities are dropped; returns null when the shape itself is wrong.
 */
export function parseStoredCart(raw: unknown): CartLine[] | null {
  if (!raw || typeof raw !== "object") return null;
  const data = raw as { v?: unknown; lines?: unknown };
  if (data.v !== 1 || !Array.isArray(data.lines)) return null;
  const out: CartLine[] = [];
  for (const item of data.lines) {
    if (!item || typeof item !== "object") continue;
    const { slug, qty } = item as { slug?: unknown; qty?: unknown };
    if (typeof slug !== "string" || !isProductSlug(slug)) continue;
    if (typeof qty !== "number" || !Number.isInteger(qty) || qty < 1) continue;
    if (out.some((l) => l.slug === slug)) continue;
    out.push({ slug, qty: Math.min(MAX_QTY, qty) });
  }
  return out;
}

/** Boxes saved in localStorage: only complete boxes of known products survive. */
export function parseStoredBoxes(raw: unknown): BoxLine[] {
  const data = raw as { boxes?: unknown } | null;
  if (!data || !Array.isArray(data.boxes)) return [];
  const out: BoxLine[] = [];
  for (const item of data.boxes) {
    const b = item as Partial<BoxLine> | null;
    if (!b || !isBoxSize(b.size) || !Array.isArray(b.slots) || typeof b.qty !== "number" || !Number.isInteger(b.qty) || b.qty < 1) continue;
    const slots = b.slots.filter((s): s is ProductSlug => typeof s === "string" && isProductSlug(s));
    if (slots.length !== BOX[b.size].slots || slots.length !== b.slots.length) continue;
    const id = boxLineId(b.size, slots);
    if (out.some((x) => x.id === id)) continue;
    out.push({ id, size: b.size, slots, qty: Math.min(MAX_QTY, b.qty) });
  }
  return out;
}
