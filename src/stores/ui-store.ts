"use client";

import { createStore, useStore } from "@/lib/create-store";

type Toast = { id: number; text: string };
type UiState = { cartOpen: boolean; menuOpen: boolean; toasts: Toast[] };

const INITIAL: UiState = { cartOpen: false, menuOpen: false, toasts: [] };
export const uiStore = createStore<UiState>(INITIAL);

let nextId = 1;
export const ui = {
  openCart: () => uiStore.set((s) => ({ ...s, cartOpen: true, menuOpen: false })),
  closeCart: () => uiStore.set((s) => ({ ...s, cartOpen: false })),
  openMenu: () => uiStore.set((s) => ({ ...s, menuOpen: true })),
  closeMenu: () => uiStore.set((s) => ({ ...s, menuOpen: false })),
  toast: (text: string) => {
    const id = nextId++;
    uiStore.set((s) => ({ ...s, toasts: [...s.toasts.slice(-2), { id, text }] }));
    window.setTimeout(() => uiStore.set((s) => ({ ...s, toasts: s.toasts.filter((t) => t.id !== id) })), 3200);
  },
};

export function useUi() {
  return useStore(uiStore, (s) => s, INITIAL);
}
