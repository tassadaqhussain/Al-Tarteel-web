'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/** Merge stored data onto defaults so new fields always exist; arrays are taken as stored. */
function mergeDeep<T>(base: T, stored: unknown): T {
  if (Array.isArray(base)) return (Array.isArray(stored) ? stored : base) as T;
  if (base && typeof base === 'object') {
    if (!stored || typeof stored !== 'object' || Array.isArray(stored)) return base;
    const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
    for (const k of Object.keys(base as Record<string, unknown>)) {
      out[k] = mergeDeep((base as Record<string, unknown>)[k], (stored as Record<string, unknown>)[k]);
    }
    return out as T;
  }
  if (stored === undefined) return base;
  return (typeof stored === typeof base || base === null ? stored : base) as T;
}

/**
 * Form state kept only in this browser's localStorage, so a person can leave to
 * read a verse and return without losing entries. Nothing is sent anywhere.
 * `ready` is false until the stored value has been read (render a skeleton).
 */
export function useLocalDraft<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  const [ready, setReady] = useState(false);
  const initialRef = useRef(initial);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) setValue(mergeDeep(initialRef.current, JSON.parse(raw)));
    } catch {
      /* corrupt or blocked storage: start fresh */
    }
    setReady(true);
  }, [key]);

  useEffect(() => {
    if (!ready) return;
    const t = window.setTimeout(() => {
      try {
        window.localStorage.setItem(key, JSON.stringify(value));
      } catch {
        /* storage full or blocked: keep working in memory */
      }
    }, 250);
    return () => window.clearTimeout(t);
  }, [key, value, ready]);

  const clear = useCallback(() => {
    try {
      window.localStorage.removeItem(key);
    } catch {
      /* ignore */
    }
    setValue(initialRef.current);
  }, [key]);

  return { value, setValue, ready, clear };
}

export interface HistoryEntry {
  id: string;
  at: string;
  title: string;
  lines: string[];
}
const HISTORY_KEY = 'qp-tools-history-v1';
interface HistoryStore { enabled: boolean; entries: Record<string, HistoryEntry[]> }
const HISTORY_DEFAULT: HistoryStore = { enabled: false, entries: {} };

/** Optional, device-only history of result summaries (no inputs are stored). */
export function useToolHistory(tool: string) {
  const { value, setValue, ready } = useLocalDraft<HistoryStore>(HISTORY_KEY, HISTORY_DEFAULT);
  const entries = value.entries[tool] ?? [];
  return {
    ready,
    enabled: value.enabled,
    entries,
    setEnabled: (enabled: boolean) => setValue((v) => ({ ...v, enabled })),
    add: (entry: Omit<HistoryEntry, 'id' | 'at'>) =>
      setValue((v) => ({
        ...v,
        entries: {
          ...v.entries,
          [tool]: [{ ...entry, id: `${Date.now()}`, at: new Date().toISOString() }, ...(v.entries[tool] ?? [])].slice(0, 20),
        },
      })),
    remove: (id: string) =>
      setValue((v) => ({ ...v, entries: { ...v.entries, [tool]: (v.entries[tool] ?? []).filter((e) => e.id !== id) } })),
    clear: () => setValue((v) => ({ ...v, entries: { ...v.entries, [tool]: [] } })),
  };
}
