'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type State = {
  /** Reciter profile slugs (see lib/reciters-data). Stored on this device only. */
  slugs: string[];
  toggle: (slug: string) => void;
  has: (slug: string) => boolean;
};

export const useFavoriteRecitersStore = create<State>()(
  persist(
    (set, get) => ({
      slugs: [],
      toggle: (slug) =>
        set((s) => ({
          slugs: s.slugs.includes(slug) ? s.slugs.filter((x) => x !== slug) : [...s.slugs, slug],
        })),
      has: (slug) => get().slugs.includes(slug),
    }),
    { name: 'qp-favorite-reciters', version: 1 },
  ),
);
