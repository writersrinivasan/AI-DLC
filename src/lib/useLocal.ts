"use client";

import { useCallback, useSyncExternalStore } from "react";

// Tiny localStorage-backed state shared across components (progress, checklists).
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = () => cb();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function useLocal<T>(key: string, fallback: T): [T, (v: T) => void] {
  const raw = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(key),
    () => null,
  );
  let value = fallback;
  if (raw !== null) {
    try {
      value = JSON.parse(raw) as T;
    } catch {
      /* ignore */
    }
  }
  const set = useCallback(
    (v: T) => {
      localStorage.setItem(key, JSON.stringify(v));
      emit();
    },
    [key],
  );
  return [value, set];
}

export function useChecklist(key: string) {
  const [done, setDone] = useLocal<string[]>(key, []);
  const toggle = (id: string) => setDone(done.includes(id) ? done.filter((d) => d !== id) : [...done, id]);
  return { done, toggle, reset: () => setDone([]) };
}
