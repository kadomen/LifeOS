"use client";

import { useCallback, useSyncExternalStore } from "react";

const PREFIX = "lifeos:storage:";

/**
 * localStorage tabanlı kalıcı durum.
 * useSyncExternalStore ile hydration güvenli: sunucu ve ilk istemci render'ı
 * fallback değerini kullanır, ardından kayıtlı değer okunur.
 */
export function useStoredState(
  key: string,
  fallback: string,
): [string, (value: string) => void] {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const eventName = PREFIX + key;
      const handler = () => onChange();
      window.addEventListener(eventName, handler);
      window.addEventListener("storage", handler);
      return () => {
        window.removeEventListener(eventName, handler);
        window.removeEventListener("storage", handler);
      };
    },
    [key],
  );

  const value = useSyncExternalStore(
    subscribe,
    () => {
      try {
        return window.localStorage.getItem(key) ?? fallback;
      } catch {
        return fallback;
      }
    },
    () => fallback,
  );

  const setValue = useCallback(
    (next: string) => {
      try {
        window.localStorage.setItem(key, next);
      } catch {
        /* localStorage kullanılamıyorsa sessizce yoksay */
      }
      window.dispatchEvent(new Event(PREFIX + key));
    },
    [key],
  );

  return [value, setValue];
}
