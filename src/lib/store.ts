"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

const EVENT = "probaho:store";
export const PREFIX = "probaho:";

function subscribe(notify: () => void) {
  window.addEventListener(EVENT, notify);
  window.addEventListener("storage", notify);
  return () => {
    window.removeEventListener(EVENT, notify);
    window.removeEventListener("storage", notify);
  };
}

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(PREFIX + key);
  } catch {
    return null;
  }
}

/**
 * Per-device state. The server and first client render see `fallback`.
 * `isValid` rejects stale or hand-edited entries.
 */
export function useStored<T>(key: string, fallback: T, isValid: (value: unknown) => boolean) {
  const raw = useSyncExternalStore(subscribe, () => read(key), () => null);
  const value = useMemo<T>(() => {
    if (raw === null) return fallback;
    try {
      const parsed: unknown = JSON.parse(raw);
      return isValid(parsed) ? (parsed as T) : fallback;
    } catch {
      return fallback;
    }
  }, [raw, fallback, isValid]);

  /** Returns false when the browser refuses to store. */
  const save = useCallback(
    (next: T) => {
      try {
        window.localStorage.setItem(PREFIX + key, JSON.stringify(next));
      } catch {
        return false;
      }
      window.dispatchEvent(new Event(EVENT));
      return true;
    },
    [key],
  );
  return [value, save] as const;
}

export function clearStored() {
  for (const key of Object.keys(window.localStorage)) {
    if (key.startsWith(PREFIX)) window.localStorage.removeItem(key);
  }
  window.dispatchEvent(new Event(EVENT));
}

const never = () => () => {};
export const useHydrated = () => useSyncExternalStore(never, () => true, () => false);
