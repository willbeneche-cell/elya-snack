"use client";

import { isProductSlug, type ProductSlug } from "@/content/products";
import { createStore, readStorage, useStore, writeStorage } from "@/lib/create-store";

const KEY = "elya:v1:favorites";
const EMPTY: ProductSlug[] = [];

export const favoritesStore = createStore<ProductSlug[]>(EMPTY);

let started = false;
export function hydrateFavorites() {
  if (started) return;
  started = true;
  const raw = readStorage(KEY);
  const list = Array.isArray(raw) ? raw.filter((s): s is ProductSlug => typeof s === "string" && isProductSlug(s)) : [];
  favoritesStore.set([...new Set(list)]);
}

/** Returns true when the product is now a favourite. */
export function toggleFavorite(slug: ProductSlug): boolean {
  const current = favoritesStore.get();
  const next = current.includes(slug) ? current.filter((s) => s !== slug) : [...current, slug];
  favoritesStore.set(next);
  writeStorage(KEY, next);
  return next.includes(slug);
}

export function useFavorites(): ProductSlug[] {
  return useStore(favoritesStore, (s) => s, EMPTY);
}
