"use client";

import { useSyncExternalStore } from "react";

/**
 * Tiny localStorage-backed stores read through useSyncExternalStore, so server render and
 * the first client render agree (server snapshot = empty) and no setState-in-effect is needed.
 * Only non-personal UI preferences are stored: favourite/recent calculator ids and theme.
 */

type Listener = () => void;

function createStore<T>(key: string, fallback: T, parse: (raw: string) => T) {
  const listeners = new Set<Listener>();
  let cacheRaw: string | null | undefined;
  let cacheValue: T = fallback;

  const read = (): T => {
    let raw: string | null = null;
    try {
      raw = window.localStorage.getItem(key);
    } catch {
      raw = null;
    }
    if (raw !== cacheRaw) {
      cacheRaw = raw;
      try {
        cacheValue = raw === null ? fallback : parse(raw);
      } catch {
        cacheValue = fallback;
      }
    }
    return cacheValue;
  };

  const emit = () => listeners.forEach((l) => l());

  const subscribe = (l: Listener) => {
    listeners.add(l);
    const onStorage = (e: StorageEvent) => {
      if (e.key === key) l();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(l);
      window.removeEventListener("storage", onStorage);
    };
  };

  const write = (value: T) => {
    try {
      window.localStorage.setItem(key, typeof value === "string" ? value : JSON.stringify(value));
    } catch {
      /* storage unavailable (private mode) — keep in memory only */
      cacheRaw = undefined;
      cacheValue = value;
    }
    emit();
  };

  const useValue = () => useSyncExternalStore(subscribe, read, () => fallback);

  return { read, write, useValue };
}

const parseIds = (raw: string): string[] => {
  const v = JSON.parse(raw);
  return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string").slice(0, 50) : [];
};

const EMPTY: string[] = [];

export const favoritesStore = createStore<string[]>("sk:favorites", EMPTY, parseIds);
export const recentStore = createStore<string[]>("sk:recent", EMPTY, parseIds);

export type ThemePref = "light" | "dark" | "system";
export const themeStore = createStore<ThemePref>("sk:theme", "system", (raw) =>
  raw === "light" || raw === "dark" ? raw : "system",
);

export function toggleFavorite(id: string) {
  const cur = favoritesStore.read();
  favoritesStore.write(cur.includes(id) ? cur.filter((x) => x !== id) : [id, ...cur]);
}

export function pushRecent(id: string) {
  const cur = recentStore.read();
  if (cur[0] === id) return;
  recentStore.write([id, ...cur.filter((x) => x !== id)].slice(0, 8));
}

export function applyTheme(pref: ThemePref) {
  const dark = pref === "dark" || (pref === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
}

export function setTheme(pref: ThemePref) {
  themeStore.write(pref);
  applyTheme(pref);
}

const noopSubscribe = () => () => {};
/** True after hydration on the client; false during SSR and the hydration render. */
export const useHydrated = () =>
  useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
