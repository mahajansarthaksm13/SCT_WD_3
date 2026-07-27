'use client';

import { useCallback, useRef, useSyncExternalStore } from 'react';

/* localStorage is an external store, so it is read through the primitive React
   provides for one. That buys three things the previous read-in-an-effect
   version had to hand-roll: no setState on mount (and so no cascading render),
   correct hydration via getServerSnapshot, and cross-tab sync for free. */

const listeners = new Set<() => void>();

/** Same-tab writes: the `storage` event only fires in *other* tabs. */
const notify = () => listeners.forEach((l) => l());

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener('storage', onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener('storage', onChange);
  };
}

/**
 * useState mirrored to localStorage. Survives reload, syncs across tabs.
 *
 * `initial` must be referentially stable (a module constant, not an inline
 * object literal) — it is a dependency of the snapshot, and a fresh identity
 * each render would resubscribe on every render.
 */
export function usePersistedState<T>(key: string, initial: T) {
  // getSnapshot has to return a *cached* value: parsing on every call would
  // hand React a new object each time and spin it forever. Re-parse only when
  // the raw string actually changed.
  const cache = useRef<{ raw: string | null; parsed: T }>({ raw: null, parsed: initial });

  const getSnapshot = useCallback((): T => {
    let raw: string | null = null;
    try {
      raw = localStorage.getItem(key);
    } catch {
      // storage unavailable (private mode, blocked) — fall through to initial
    }
    if (raw !== cache.current.raw) {
      let parsed = initial;
      if (raw !== null) {
        try {
          parsed = JSON.parse(raw) as T;
        } catch {
          // malformed entry — keep the default rather than crashing the app
        }
      }
      cache.current = { raw, parsed };
    }
    return cache.current.parsed;
  }, [key, initial]);

  // On the server, and on the hydrating render, there is no localStorage —
  // both sides agree on `initial`, then React re-renders with the real value.
  const getServerSnapshot = useCallback(() => initial, [initial]);

  const value = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setValue = useCallback(
    (update: T | ((prev: T) => T)) => {
      const next =
        typeof update === 'function' ? (update as (prev: T) => T)(getSnapshot()) : update;
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {
        // storage full or disabled — non-fatal, the value just will not persist
      }
      notify();
    },
    [key, getSnapshot],
  );

  return [value, setValue] as const;
}
