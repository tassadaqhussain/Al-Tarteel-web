import { quranApi } from '@/lib/api';
import { cleanTranslationText } from '@/lib/clean-translation';
import { getCuratedDailyVerse } from '@/lib/daily-motivation/curated-ayah';
import type { ContentLocale } from '@/lib/i18n/content-locales';
import { LOCALE_TEXT_TRANSLATION_SLUG } from '@/lib/i18n/locale-translation-slugs';

export const TRANSLATION = { slug: 'en-sahih-international', name: 'Saheeh International' };

const LOCALE_TRANSLATION_META: Record<ContentLocale, { slug: string; name: string; qfId: number }> = {
  en: { slug: LOCALE_TEXT_TRANSLATION_SLUG.en, name: 'Saheeh International', qfId: 20 },
  ur: { slug: LOCALE_TEXT_TRANSLATION_SLUG.ur, name: 'بیان القرآن', qfId: 234 },
  ps: { slug: LOCALE_TEXT_TRANSLATION_SLUG.ps, name: 'پښتو ژباړه', qfId: 118 },
  fa: { slug: LOCALE_TEXT_TRANSLATION_SLUG.fa, name: 'ترجمه فارسی', qfId: 135 },
};

export type VerseRef = { surah: number; ayah: number };
export type DailyAyah = VerseRef & {
  id: number;
  textUthmani: string;
  translation: string;
  translatorName?: string;
};

/**
 * Fallback to the official Quran.com v4 API when the local QuranPilot API
 * container is offline during development. Never invents or hardcodes verses.
 */
async function loadFromQuranComFallback(
  ref: VerseRef,
  locale: ContentLocale,
): Promise<DailyAyah | null> {
  const meta = LOCALE_TRANSLATION_META[locale];
  try {
    const url = `https://api.quran.com/api/v4/verses/by_key/${ref.surah}:${ref.ayah}?words=false&translations=${meta.qfId}&fields=text_uthmani`;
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
    const rawTranslation = verse.translations?.[0]?.text ?? '';
    return {
      surah: ref.surah,
      ayah: ref.ayah,
      id: verse.id ?? ref.surah * 1000 + ref.ayah,
      textUthmani: verse.text_uthmani,
      translation: rawTranslation ? cleanTranslationText(rawTranslation) : '',
      translatorName: meta.name,
    };
  } catch {
    return null;
  }
}

/** Verse text from the canonical API, with verified Quran.com v4 fallback if unreachable. */
export async function loadDailyAyah(
  ref: VerseRef,
  locale: ContentLocale = 'en',
): Promise<DailyAyah | null> {
  const meta = LOCALE_TRANSLATION_META[locale];
  try {
    const res = await quranApi.ayah(ref.surah, ref.ayah, { translations: meta.slug });
    if (res?.textUthmani) {
      const text = res.translations?.[0]?.text;
      return {
        surah: ref.surah,
        ayah: ref.ayah,
        id: res.id,
        textUthmani: res.textUthmani,
        translation: text ? cleanTranslationText(text) : '',
        translatorName: meta.name,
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
  locale: ContentLocale = 'en',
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
