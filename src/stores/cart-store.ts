"use client";

import { addBoxLine, addLine, parseStoredBoxes, parseStoredCart, removeLine, setBoxQty, setLineQty, type BoxLine, type CartLine } from "@/domain/cart";
import type { BoxSize } from "@/domain/box";
import type { ProductSlug } from "@/content/products";
import { createStore, readStorage, useStore, writeStorage } from "@/lib/create-store";

const KEY = "elya:v1:cart";

type CartState = { lines: CartLine[]; boxes: BoxLine[]; hydrated: boolean };
const EMPTY: CartState = { lines: [], boxes: [], hydrated: false };

export const cartStore = createStore<CartState>(EMPTY);

let started = false;

/** Reads the saved cart once, after the first render, and keeps tabs in sync. Returns false if saved data was unreadable. */
export function hydrateCart(): boolean {
  if (started) return true;
  started = true;
  const raw = readStorage(KEY);
  const parsed = raw === undefined ? [] : parseStoredCart(raw);
  cartStore.set({ lines: parsed ?? [], boxes: parsed ? parseStoredBoxes(raw) : [], hydrated: true });
  window.addEventListener("storage", (e) => {
    if (e.key !== KEY) return;
    let raw: unknown = { v: 1, lines: [] };
    try {
      if (e.newValue) raw = JSON.parse(e.newValue);
    } catch {
      return;
    }
    const next = parseStoredCart(raw);
    if (next) cartStore.set((s) => ({ ...s, lines: next, boxes: parseStoredBoxes(raw) }));
  });
  return parsed !== null;
}

function commit(lines: CartLine[], boxes: BoxLine[] = cartStore.get().boxes) {
  cartStore.set((s) => ({ ...s, lines, boxes }));
  writeStorage(KEY, { v: 1, lines, boxes });
}

export const cart = {
  add: (slug: ProductSlug, qty = 1) => commit(addLine(cartStore.get().lines, slug, qty)),
  setQty: (slug: ProductSlug, qty: number) => commit(setLineQty(cartStore.get().lines, slug, qty)),
  remove: (slug: ProductSlug) => commit(removeLine(cartStore.get().lines, slug)),
  addBox: (size: BoxSize, slots: CartLine["slug"][], qty = 1) => commit(cartStore.get().lines, addBoxLine(cartStore.get().boxes, size, slots, qty)),
  setBoxQty: (id: string, qty: number) => commit(cartStore.get().lines, setBoxQty(cartStore.get().boxes, id, qty)),
  clear: () => commit([], []),
};

export function useCart() {
  return useStore(cartStore, (s) => s, EMPTY);
}
