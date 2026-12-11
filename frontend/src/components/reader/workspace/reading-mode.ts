'use client';

import { useCallback } from 'react';
import { useSettingsStore } from '@/stores/settingsStore';

export type ReadingModeId = 'translation' | 'mushaf' | 'words' | 'tajweed';
export const READING_MODES: ReadingModeId[] = ['translation', 'mushaf', 'words', 'tajweed'];

/** One "reading mode" choice mapped onto the reader's existing display settings. */
export function useReadingMode(): [ReadingModeId, (mode: ReadingModeId) => void] {
  const mode = useSettingsStore<ReadingModeId>((s) => {
    if (s.readerViewMode === 'arabic') return 'mushaf';
    if (s.showTajweedRules) return 'tajweed';
    if (s.showWordByWord && s.wordByWordDisplay === 'inline') return 'words';
    return 'translation';
  });

  const setMode = useCallback((next: ReadingModeId) => {
    const s = useSettingsStore.getState();
    s.setReaderViewMode(next === 'mushaf' ? 'arabic' : 'verse');
    if (next === 'mushaf') return;
    s.setShowTajweedRules(next === 'tajweed');
    // Tajweed colouring applies to the Uthmani script only.
    if (next === 'tajweed' && s.mushafType === 'indopak') s.setMushafType('uthmani');
    s.setWordByWordDisplay(next === 'words' ? 'inline' : 'tooltip');
    if (next === 'words') s.setShowWordByWord(true);
  }, []);

  return [mode, setMode];
}
