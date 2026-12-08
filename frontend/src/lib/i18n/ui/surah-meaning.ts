import { getSurahMeaning } from '@/lib/surah-meta';
import type { UiDict } from './en';

/** Surah name meaning in the interface language, falling back to English. */
export function surahMeaning(ui: UiDict, surahNumber: number): string {
  return ui.surahMeanings[String(surahNumber)] || getSurahMeaning(surahNumber);
}
