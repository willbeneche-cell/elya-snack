"use client";

import { useSyncExternalStore } from "react";

/**
 * Minimal external store (a few lines instead of a state library).
 * Works with React 19 concurrent rendering through useSyncExternalStore
 * and can be read or updated outside React (animations, event handlers).
 */
export type Store<T> = {
  get: () => T;
  set: (next: T | ((prev: T) => T)) => void;
  subscribe: (listener: () => void) => () => void;
};

export function createStore<T>(initial: T): Store<T> {
  let state = initial;
  const listeners = new Set<() => void>();
  return {
    get: () => state,
    set: (next) => {
      const value = typeof next === "function" ? (next as (prev: T) => T)(state) : next;
      if (Object.is(value, state)) return;
      state = value;
      listeners.forEach((l) => l());
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

export function useStore<T, S = T>(store: Store<T>, selector: (s: T) => S = (s) => s as unknown as S, serverValue?: T): S {
  return useSyncExternalStore(
    store.subscribe,
    () => selector(store.get()),
    () => selector(serverValue ?? store.get()),
  );
}

export function readStorage(key: string): unknown {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : undefined;
  } catch {
    return null;
  }
}

export function writeStorage(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Private mode or full storage: the cart still works for this visit.
  }
}
