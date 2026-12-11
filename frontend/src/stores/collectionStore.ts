'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type CollectionReadingMode = 'translation' | 'mushaf' | 'wbw' | 'memorize';
export type CollectionRepeat = 'off' | 'ayah' | 'surah' | 'collection';
export type CollectionView = 'focus' | 'all';
export type TranslationChoice = { slug: string; language: string };

type PersistedState = {
  mode: CollectionReadingMode;
  /** Collection slugs the user saved (device-local, no account needed). */
  saved: string[];
  /** Completed memorization sessions keyed `surah:from-to`. Real counts only. */
  memoSessions: Record<string, number>;
  memoRepeatCount: number;
  memoHideArabic: boolean;
  memoHideTranslation: boolean;
  /** Focused single-surah or continuous reading, per collection. */
  view: Record<string, CollectionView>;
  /** Chosen translation per page language; absent means the page's own. */
  translation: Record<string, TranslationChoice>;
  leftOpen: boolean;
  rightOpen: boolean;
  setView: (slug: string, view: CollectionView) => void;
  setTranslation: (locale: string, choice: TranslationChoice) => void;
  setLeftOpen: (v: boolean) => void;
  setRightOpen: (v: boolean) => void;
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
      view: {},
      translation: {},
      leftOpen: true,
      rightOpen: true,
      setView: (slug, view) => set((s) => ({ view: { ...s.view, [slug]: view } })),
      setTranslation: (locale, choice) => set((s) => ({ translation: { ...s.translation, [locale]: choice } })),
      setLeftOpen: (leftOpen) => set({ leftOpen }),
      setRightOpen: (rightOpen) => set({ rightOpen }),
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

export type TranslationText = { text: string; translator: string };

/** Non-persisted view state shared by the navigation, rows, queue and settings. */
type ViewState = {
  activeSection: string | null;
  repeat: CollectionRepeat;
  /** True while Play All is fetching the queue. */
  preparing: boolean;
  setPreparing: (v: boolean) => void;
  /** Repetitions for the chosen repeat mode; 0 repeats until stopped. */
  repeatCount: number;
  /** Alternative translations fetched on demand: slug -> "surah:ayah" -> text. */
  texts: Record<string, Record<string, TranslationText>>;
  setActiveSection: (id: string | null) => void;
  setRepeat: (r: CollectionRepeat) => void;
  setRepeatCount: (n: number) => void;
  addTexts: (slug: string, texts: Record<string, TranslationText>) => void;
};

export const useCollectionView = create<ViewState>((set) => ({
  activeSection: null,
  repeat: 'off',
  preparing: false,
  setPreparing: (preparing) => set({ preparing }),
  repeatCount: 0,
  texts: {},
  setActiveSection: (activeSection) => set({ activeSection }),
  setRepeat: (repeat) => set({ repeat }),
  setRepeatCount: (repeatCount) => set({ repeatCount }),
  addTexts: (slug, texts) => set((s) => ({ texts: { ...s.texts, [slug]: { ...s.texts[slug], ...texts } } })),
}));
