import { quranApi } from '@/lib/api';
import { cleanTranslationText } from '@/lib/clean-translation';
import { getCuratedDailyVerse } from '@/lib/daily-motivation/curated-ayah';

export const TRANSLATION = { slug: 'en-sahih-international', name: 'Saheeh International' };

export type VerseRef = { surah: number; ayah: number };
export type DailyAyah = VerseRef & { id: number; textUthmani: string; translation: string };

/** Verse text from the canonical API, or null when it returns none. */
export async function loadDailyAyah(ref: VerseRef): Promise<DailyAyah | null> {
  const res = await quranApi.ayah(ref.surah, ref.ayah, { translations: TRANSLATION.slug });
  if (!res?.textUthmani) return null;
  const text = res.translations?.[0]?.text;
  return {
    surah: ref.surah,
    ayah: ref.ayah,
    id: res.id,
    textUthmani: res.textUthmani,
    translation: text ? cleanTranslationText(text) : '',
  };
}

/** A slow API must not hold back the page; the browser asks again if this gives up. */
const SERVER_WAIT_MS = 1500;

/**
 * Server preload. A visitor's local date can be a day either side of UTC, so
 * this returns today's verse first, then tomorrow's and yesterday's.
 */
export async function preloadDailyAyahs(now = Date.now()): Promise<Array<DailyAyah | null>> {
  return Promise.all(
    [0, 1, -1].map((offset) => {
      const key = new Date(now + offset * 86_400_000).toISOString().slice(0, 10);
      return Promise.race([
        loadDailyAyah(getCuratedDailyVerse(key)).catch(() => null),
        new Promise<null>((resolve) => setTimeout(resolve, SERVER_WAIT_MS, null)),
      ]);
    }),
  );
}
