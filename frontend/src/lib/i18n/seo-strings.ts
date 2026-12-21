import type { ContentLocale } from '@/lib/i18n/content-locales';

/**
 * Per-locale SEO copy for surah pages.
 *
 * Titles name the intent people actually search for — the translation language
 * and audio — instead of a generic "Read, Listen & Translation", so the prefixed
 * locales can compete for "<surah> <language> translation" queries.
 */

type SurahCopyInput = {
  /** Transliterated surah name, e.g. "Al-Ikhlas". */
  name: string;
  /** English meaning, e.g. "The Sincerity". May be empty. */
  meaning: string;
  /** Arabic name. May be empty. */
  arabic: string;
  ayahCount: number;
  /** Common alternative Latin spellings (English copy only). */
  alts?: string[];
};

type PageRange = { start: number; end: number } | null;

export type SurahCopy = { title: string; description: string };

type SurahCopyBuilder = (input: SurahCopyInput, range: PageRange) => SurahCopy;

const BUILDERS: Record<ContentLocale, SurahCopyBuilder> = {
  en: ({ name, meaning, arabic, ayahCount, alts }, range) => {
    if (range) {
      return {
        title: `Surah ${name} (${range.start}–${range.end}) – Audio & Translation`,
        description: `Read Surah ${name} verses ${range.start}–${range.end} with Arabic Uthmani text, English translation, and verse-by-verse Quran audio on QuranPilot.`,
      };
    }
    // Keep the whole "<title> | QuranPilot" within ~72 characters; drop the Arabic name if it would not fit.
    const withArabic = arabic ? `Surah ${name} (${arabic}) – Arabic, Translation & Audio` : '';
    const title =
      withArabic && withArabic.length + ' | QuranPilot'.length <= 72
        ? withArabic
        : `Surah ${name} – Arabic, Translation & Audio`;
    const spellings = (alts ?? []).slice(0, 3);
    return {
      title,
      description: [
        `Read Surah ${name}${arabic ? ` (${arabic})` : ''}${meaning ? `, “${meaning}”` : ''}`,
        ayahCount ? `– ${ayahCount} verses –` : '–',
        'with the Arabic Uthmani text, English translation, transliteration and verse-by-verse audio.',
        spellings.length ? `Also spelled ${spellings.join(', ')}.` : '',
      ]
        .filter(Boolean)
        .join(' '),
    };
  },

  ur: ({ name, ayahCount }, range) =>
    range
      ? {
          title: `سورہ ${name} – آیات ${range.start}–${range.end}، اردو ترجمہ، تلاوت اور آڈیو`,
          description: `سورہ ${name} کی آیات ${range.start}–${range.end} عربی متن، اردو ترجمہ اور آیت بہ آیت آڈیو کے ساتھ پڑھیں۔`,
        }
      : {
          title: `سورہ ${name} – اردو ترجمہ، تلاوت اور آڈیو`,
          description: [
            `سورہ ${name} آن لائن پڑھیں`,
            ayahCount ? `— ${ayahCount} آیات` : '',
            'عربی عثمانی متن، اردو ترجمہ اور آیت بہ آیت آڈیو کے ساتھ۔',
          ]
            .filter(Boolean)
            .join(' '),
        },

  ps: ({ name, ayahCount }, range) =>
    range
      ? {
          title: `سورت ${name} – آیتونه ${range.start}–${range.end}، پښتو ژباړه، تلاوت او غږ`,
          description: `د سورت ${name} آیتونه ${range.start}–${range.end} د عربي متن، پښتو ژباړې او آیت په آیت غږ سره ولولئ.`,
        }
      : {
          title: `سورت ${name} – پښتو ژباړه، تلاوت او غږ`,
          description: [
            `سورت ${name} آنلاین ولولئ`,
            ayahCount ? `— ${ayahCount} آیتونه` : '',
            'د عربي عثماني متن، پښتو ژباړې او آیت په آیت غږ سره.',
          ]
            .filter(Boolean)
            .join(' '),
        },

  fa: ({ name, ayahCount }, range) =>
    range
      ? {
          title: `سوره ${name} – آیات ${range.start}–${range.end}، ترجمه فارسی، تلاوت و صوت`,
          description: `آیات ${range.start}–${range.end} سوره ${name} را با متن عربی، ترجمه فارسی و صوت آیه به آیه بخوانید.`,
        }
      : {
          title: `سوره ${name} با ترجمه فارسی، تلاوت و صوت`,
          description: [
            `سوره ${name} را آنلاین بخوانید`,
            ayahCount ? `— ${ayahCount} آیه` : '',
            'همراه با متن عثمانی عربی، ترجمه فارسی و صوت آیه به آیه.',
          ]
            .filter(Boolean)
            .join(' '),
        },
};

export function surahCopy(
  locale: ContentLocale,
  input: SurahCopyInput,
  range: PageRange,
): SurahCopy {
  return BUILDERS[locale](input, range);
}
