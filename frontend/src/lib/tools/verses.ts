import { quranApi } from '@/lib/api';
import { cleanTranslationText } from '@/lib/clean-translation';
import { getSurahArabicName, SURAH_SIMPLE_NAMES } from '@/lib/surah-meta';
import { parseRef } from './registry';

export interface ToolVerse {
  ref: string;
  surah: number;
  ayah: number;
  surahName: string;
  surahArabic: string;
  /** Uthmani text exactly as served by the Quran API. */
  arabic: string;
  translation: string | null;
}

const TRANSLATION = 'en-sahih-international';

/**
 * Loads verses from the Quran API (never hard-coded). A reference that cannot be
 * loaded resolves to null so the UI can show a link instead of inventing text.
 */
export async function loadToolVerses(refs: readonly string[]): Promise<Record<string, ToolVerse | null>> {
  const entries = await Promise.all(
    refs.map(async (ref): Promise<[string, ToolVerse | null]> => {
      const p = parseRef(ref);
      if (!p) return [ref, null];
      const res = await quranApi.ayah(p.surah, p.ayah, { translations: TRANSLATION }).catch(() => null);
      if (!res?.textUthmani) return [ref, null];
      const t = res.translations?.[0]?.text;
      return [
        ref,
        {
          ref,
          surah: p.surah,
          ayah: p.ayah,
          surahName: SURAH_SIMPLE_NAMES[p.surah] ?? `Surah ${p.surah}`,
          surahArabic: getSurahArabicName(p.surah),
          arabic: res.textUthmani,
          translation: t ? cleanTranslationText(t) : null,
        },
      ];
    }),
  );
  return Object.fromEntries(entries);
}
