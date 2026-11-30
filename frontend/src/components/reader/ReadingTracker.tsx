'use client';

import { useEffect } from 'react';
import { useSettingsStore } from '@/stores/settingsStore';
import { useDailyMotivationStore } from '@/stores/dailyMotivationStore';
import { getSurahArabicName } from '@/lib/surah-meta';

interface Props {
  surahNumber: number;
  surahName: string;
  surahNameArabic?: string;
  firstAyahNumber: number;
}

/**
 * Invisible client component mounted inside the surah page.
 * Persists reading position, credits unique ayahs toward today's goal,
 * and softly tracks reading minutes while the chapter is open.
 */
export function ReadingTracker({
  surahNumber,
  surahName,
  surahNameArabic,
  firstAyahNumber,
}: Props) {
  const setLastRead = useSettingsStore((s) => s.setLastRead);
  const addRecentSurah = useSettingsStore((s) => s.addRecentSurah);
  const recordAyahView = useDailyMotivationStore((s) => s.recordAyahView);
  const addMinutes = useDailyMotivationStore((s) => s.addMinutes);

  useEffect(() => {
    const existing = useSettingsStore.getState().lastRead;
    const hash = typeof window !== 'undefined' ? window.location.hash : '';
    const match = /^#ayah-(?:number-)?(\d+)$/.exec(hash);
    const hashAyah = match ? parseInt(match[1], 10) : null;

    // Do not overwrite a further reading position or target hash ayah on page open
    const targetAyah =
      hashAyah && Number.isFinite(hashAyah) && hashAyah > 0
        ? hashAyah
        : existing?.surahNumber === surahNumber && existing.ayahNumber > firstAyahNumber
          ? existing.ayahNumber
          : firstAyahNumber;

    setLastRead({
      surahNumber,
      surahName,
      surahNameArabic: getSurahArabicName(surahNumber, surahNameArabic),
      ayahNumber: targetAyah,
      timestamp: Date.now(),
    });
    addRecentSurah(surahNumber);
    recordAyahView(surahNumber, targetAyah);
  }, [
    surahNumber,
    surahName,
    surahNameArabic,
    firstAyahNumber,
    setLastRead,
    addRecentSurah,
    recordAyahView,
  ]);

  useEffect(() => {
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') addMinutes(1);
    }, 60_000);
    return () => window.clearInterval(id);
  }, [addMinutes]);

  return null;
}
