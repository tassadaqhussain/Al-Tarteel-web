import { quranApi } from '@/lib/api';
import { cleanTranslationText } from '@/lib/clean-translation';
import { getCuratedDailyVerse } from '@/lib/daily-motivation/curated-ayah';
import type { AppLocale } from '@/lib/i18n/app-locales';
import { defaultTranslationSlugForLocale } from '@/lib/i18n/preferred-translations';

export const TRANSLATION = { slug: 'en-sahih-international', name: 'Saheeh International' };

/**
 * Verified Quran.com v4 translation IDs per AppLocale used ONLY as fallback
 * when the local QuranPilot API container is unreachable. Arabic (`ar`) shows
 * pure verified Uthmani script with no redundant translation line.
 */
const LOCALE_QF_TRANSLATION: Record<AppLocale, { id: number | null; name: string }> = {
  en: { id: 20, name: 'Saheeh International' },
  ar: { id: null, name: '' },
  ur: { id: 234, name: 'فتح محمد جالندھری' },
  ps: { id: 118, name: 'زکریا عبدالسلام' },
  fa: { id: 135, name: 'ترجمه فارسی' },
  fr: { id: 136, name: 'Montada Islamic Foundation' },
  tr: { id: 77, name: 'Diyanet İşleri' },
  id: { id: 33, name: 'Kemenag RI' },
  bn: { id: 161, name: 'Taisirul Quran' },
  es: { id: 83, name: 'Sheikh Isa Garcia' },
  hi: { id: 122, name: 'Maulana Azizul Haque' },
  ru: { id: 45, name: 'Elmir Kuliev' },
  zh: { id: 56, name: 'Ma Jian' },
  ms: { id: 39, name: 'Abdullah Muhammad Basmeih' },
  pt: { id: 43, name: 'Samir El-Hayek' },
  nl: { id: 144, name: 'Sofian S. Siregar' },
  it: { id: 153, name: 'Hamza Roberto Piccardo' },
  th: { id: 51, name: 'King Fahad Complex' },
  vi: { id: 220, name: 'Ruwwad Center' },
  sw: { id: 49, name: 'Ali Muhsin Al-Barwani' },
  sq: { id: 88, name: 'Hasan Efendi Nahi' },
};

export type VerseRef = { surah: number; ayah: number };
export type DailyAyah = VerseRef & {
  id: number;
  textUthmani: string;
  translation: string;
  translatorName?: string;
};

async function loadFromQuranComFallback(
  ref: VerseRef,
  locale: AppLocale,
): Promise<DailyAyah | null> {
  const qf = LOCALE_QF_TRANSLATION[locale] ?? LOCALE_QF_TRANSLATION.en;
  try {
    const transParam = qf.id != null ? `&translations=${qf.id}` : '';
    const url = `https://api.quran.com/api/v4/verses/by_key/${ref.surah}:${ref.ayah}?words=false${transParam}&fields=text_uthmani`;
    const res = await fetch(url, { next: { revalidate: 3600 } });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      verse?: {
        id?: number;
        text_uthmani?: string;
        translations?: Array<{ text?: string }>;
      };
    };
    const verse = data?.verse;
    if (!verse?.text_uthmani) return null;
    const rawTranslation = qf.id != null ? (verse.translations?.[0]?.text ?? '') : '';
    return {
      surah: ref.surah,
      ayah: ref.ayah,
      id: verse.id ?? ref.surah * 1000 + ref.ayah,
      textUthmani: verse.text_uthmani,
      translation: rawTranslation ? cleanTranslationText(rawTranslation) : '',
      translatorName: qf.name,
    };
  } catch {
    return null;
  }
}

/** Verse text from the canonical API, with verified Quran.com v4 fallback if unreachable. */
export async function loadDailyAyah(
  ref: VerseRef,
  locale: AppLocale = 'en',
): Promise<DailyAyah | null> {
  const slug = defaultTranslationSlugForLocale(locale);
  const qf = LOCALE_QF_TRANSLATION[locale] ?? LOCALE_QF_TRANSLATION.en;
  try {
    const res = await quranApi.ayah(ref.surah, ref.ayah, { translations: slug });
    if (res?.textUthmani) {
      const text = locale === 'ar' ? '' : res.translations?.[0]?.text;
      return {
        surah: ref.surah,
        ayah: ref.ayah,
        id: res.id,
        textUthmani: res.textUthmani,
        translation: text ? cleanTranslationText(text) : '',
        translatorName: qf.name,
      };
    }
  } catch {
    /* fall through to verified fallback */
  }
  return loadFromQuranComFallback(ref, locale);
}

/** A slow API must not hold back the page; the browser asks again if this gives up. */
const SERVER_WAIT_MS = 2500;

/**
 * Server preload. A visitor's local date can be a day either side of UTC, so
 * this returns today's verse first, then tomorrow's and yesterday's.
 */
export async function preloadDailyAyahs(
  locale: AppLocale = 'en',
  now = Date.now(),
): Promise<Array<DailyAyah | null>> {
  return Promise.all(
    [0, 1, -1].map((offset) => {
      const key = new Date(now + offset * 86_400_000).toISOString().slice(0, 10);
      return Promise.race([
        loadDailyAyah(getCuratedDailyVerse(key), locale).catch(() => null),
        new Promise<null>((resolve) => setTimeout(resolve, SERVER_WAIT_MS, null)),
      ]);
    }),
  );
}
