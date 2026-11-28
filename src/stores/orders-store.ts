"use client";

import { MAX_STORED_ORDERS, parseStoredOrders, type OrderRecord } from "@/domain/order";
import { createStore, readStorage, useStore, writeStorage } from "@/lib/create-store";

/** Demo orders kept in this browser only. Records hold the bag contents, never contact details. */
const KEY = "elya:v1:orders";

type OrdersState = { list: OrderRecord[]; hydrated: boolean };
const EMPTY: OrdersState = { list: [], hydrated: false };

export const ordersStore = createStore<OrdersState>(EMPTY);

let started = false;
export function hydrateOrders() {
  if (started) return;
  started = true;
  ordersStore.set({ list: parseStoredOrders(readStorage(KEY)), hydrated: true });
  window.addEventListener("storage", (e) => {
    if (e.key !== KEY) return;
    let raw: unknown = [];
    try {
      if (e.newValue) raw = JSON.parse(e.newValue);
    } catch {
      return;
    }
    ordersStore.set({ list: parseStoredOrders(raw), hydrated: true });
  });
}

export const orders = {
  place(order: OrderRecord) {
    const list = [order, ...ordersStore.get().list.filter((o) => o.id !== order.id)].slice(0, MAX_STORED_ORDERS);
    ordersStore.set({ list, hydrated: true });
    writeStorage(KEY, list);
  },
  clear() {
    ordersStore.set({ list: [], hydrated: true });
    writeStorage(KEY, []);
  },
};

export function useOrders(): OrdersState {
  return useStore(ordersStore, (s) => s, EMPTY);
}
