"use client";

import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "wishlist";
const CHANGE_EVENT = "wishlist-changed";

function readKeys(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeKeys(keys: string[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(keys));
    window.dispatchEvent(new Event(CHANGE_EVENT));
  } catch {
    // localStorage unavailable (private mode, disabled, etc.) - the toggle
    // just won't persist across reloads.
  }
}

export function getWishlist(): string[] {
  return readKeys();
}

export function toggleWishlist(key: string): string[] {
  const current = readKeys();
  const next = current.includes(key) ? current.filter((k) => k !== key) : [...current, key];
  writeKeys(next);
  return next;
}

// Reactive view of the wishlist: re-reads on mount and whenever any
// component (including this hook's own toggle()) changes it, so the heart
// button, My List page, and any nav badge all stay in sync.
export function useWishlist() {
  const [keys, setKeys] = useState<string[]>([]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrating from localStorage after mount, not derived from props/state
    setKeys(getWishlist());
    const handler = () => setKeys(getWishlist());
    window.addEventListener(CHANGE_EVENT, handler);
    return () => window.removeEventListener(CHANGE_EVENT, handler);
  }, []);

  const toggle = useCallback((key: string) => {
    toggleWishlist(key);
  }, []);

  const has = useCallback((key: string) => keys.includes(key), [keys]);

  return { keys, has, toggle };
}
