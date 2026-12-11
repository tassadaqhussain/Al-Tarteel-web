'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type ReaderNavTab = 'surah' | 'juz' | 'page';
export type CompanionTab = 'tafsir' | 'meaning' | 'notes';

interface ReaderLayoutState {
  navTab: ReaderNavTab;
  navCollapsed: boolean;
  companionCollapsed: boolean;
  companionTab: CompanionTab;
  /** Phone/tablet overlays. Never persisted. */
  navDrawerOpen: boolean;
  companionSheetOpen: boolean;
  setNavTab: (tab: ReaderNavTab) => void;
  setNavCollapsed: (v: boolean) => void;
  setCompanionCollapsed: (v: boolean) => void;
  setCompanionTab: (tab: CompanionTab) => void;
  setNavDrawerOpen: (v: boolean) => void;
  setCompanionSheetOpen: (v: boolean) => void;
}

export const useReaderLayoutStore = create<ReaderLayoutState>()(
  persist(
    (set) => ({
      navTab: 'surah',
      navCollapsed: false,
      companionCollapsed: false,
      companionTab: 'tafsir',
      navDrawerOpen: false,
      companionSheetOpen: false,
      setNavTab: (navTab) => set({ navTab }),
      setNavCollapsed: (navCollapsed) => set({ navCollapsed }),
      setCompanionCollapsed: (companionCollapsed) => set({ companionCollapsed }),
      setCompanionTab: (companionTab) => set({ companionTab }),
      setNavDrawerOpen: (navDrawerOpen) => set({ navDrawerOpen }),
      setCompanionSheetOpen: (companionSheetOpen) => set({ companionSheetOpen }),
    }),
    {
      name: 'qp-reader-layout',
      partialize: ({ navTab, navCollapsed, companionCollapsed, companionTab }) => ({
        navTab,
        navCollapsed,
        companionCollapsed,
        companionTab,
      }),
    },
  ),
);
