'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type CollectionReadingMode = 'translation' | 'mushaf' | 'wbw' | 'memorize';
export type CollectionRepeat = 'off' | 'ayah' | 'surah' | 'collection';

type PersistedState = {
  mode: CollectionReadingMode;
  /** Collection slugs the user saved (device-local, no account needed). */
  saved: string[];
  /** Completed memorization sessions keyed `surah:from-to`. Real counts only. */
  memoSessions: Record<string, number>;
  memoRepeatCount: number;
  memoHideArabic: boolean;
  memoHideTranslation: boolean;
  setMode: (mode: CollectionReadingMode) => void;
  toggleSaved: (slug: string) => void;
  completeMemoSession: (key: string) => void;
  setMemoRepeatCount: (n: number) => void;
  setMemoHideArabic: (v: boolean) => void;
  setMemoHideTranslation: (v: boolean) => void;
};

export const useCollectionStore = create<PersistedState>()(
  persist(
    (set) => ({
      mode: 'translation',
      saved: [],
      memoSessions: {},
      memoRepeatCount: 3,
      memoHideArabic: false,
      memoHideTranslation: false,
      setMode: (mode) => set({ mode }),
      toggleSaved: (slug) =>
        set((s) => ({
          saved: s.saved.includes(slug) ? s.saved.filter((x) => x !== slug) : [...s.saved, slug],
        })),
      completeMemoSession: (key) =>
        set((s) => ({ memoSessions: { ...s.memoSessions, [key]: (s.memoSessions[key] ?? 0) + 1 } })),
      setMemoRepeatCount: (memoRepeatCount) => set({ memoRepeatCount }),
      setMemoHideArabic: (memoHideArabic) => set({ memoHideArabic }),
      setMemoHideTranslation: (memoHideTranslation) => set({ memoHideTranslation }),
    }),
    { name: 'qp-collection', version: 1 },
  ),
);

/** Non-persisted view state shared by the scroll-spy, tabs, cards and sidebar. */
type ViewState = {
  activeSection: string | null;
  repeat: CollectionRepeat;
  setActiveSection: (id: string | null) => void;
  setRepeat: (r: CollectionRepeat) => void;
};

export const useCollectionView = create<ViewState>((set) => ({
  activeSection: null,
  repeat: 'off',
  setActiveSection: (activeSection) => set({ activeSection }),
  setRepeat: (repeat) => set({ repeat }),
}));
