import {
  getSurahSuggestions,
  normalizeSearchText,
} from '@/lib/search-intelligence';
import { getSurahHref, getSurahPath } from '@/lib/surah-meta';
import { parseVoiceIntent } from '@/lib/voice/parseVoiceIntent';

/**
 * Words that introduce a juz, page or hizb reference. A number after one of
 * these counts that unit, never an ayah.
 */
// \b is defined over [A-Za-z0-9_], so it never matches after an Arabic
// letter; use an explicit space-or-end boundary instead.
const NON_AYAH_PREFIX =
  /^(?:page|pg|juz|para|hizb|جزء|پارہ|پارا|سپارہ|صفحة|صفحه|صفحہ|حزب)(?:\s|$)/i;

const ORDINAL_AYAHS: Record<string, number> = {
  first: 1,
  second: 2,
  third: 3,
  fourth: 4,
  fifth: 5,
  sixth: 6,
  seventh: 7,
  eighth: 8,
  ninth: 9,
  tenth: 10,
};

/** Resolve searches that identify a single Quran location without an API call. */
export function resolveDirectSearchHref(raw: string): string | null {
  const query = raw.trim();
  const normalized = normalizeSearchText(query);
  if (!normalized) return null;

  // A bare ordinal ayah has one unambiguous conventional interpretation: the
  // corresponding opening verse of the Quran (Al-Fatihah). This is especially
  // useful for voice/search-box queries such as “second ayat”. Surah-qualified
  // ordinal forms continue through the normal voice parser below.
  const ordinalAyah = normalized.match(/^(first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth)\s+(?:ayah|ayat|verse)$/i);
  if (ordinalAyah) {
    return getSurahHref(1, { ayahNumber: ORDINAL_AYAHS[ordinalAyah[1].toLowerCase()] });
  }

  const intent = parseVoiceIntent(query);
  if (intent.type === 'OPEN_AYAH' && intent.surahNumber && intent.ayahNumber) {
    return getSurahHref(intent.surahNumber, { ayahNumber: intent.ayahNumber });
  }
  if (intent.type === 'OPEN_SURAH' && intent.surahNumber && intent.confidence >= 0.99) {
    return getSurahPath(intent.surahNumber);
  }
  if (intent.type === 'NAVIGATION' && intent.destination && intent.destination !== 'BACK') {
    return intent.destination;
  }

  // Arabic and Urdu speakers say جزء / پارہ rather than "juz".
  const juzMatch = normalized.match(/^(?:juz|para|جزء|پارہ|پارا|سپارہ)\s+(\d{1,2})$/i);
  if (juzMatch) {
    const juzNumber = Number(juzMatch[1]);
    if (juzNumber >= 1 && juzNumber <= 30) return `/juz/${juzNumber}`;
  }

  const trailingAyah = normalized.match(/^(.+?)\s+(\d{1,3})$/);
  if (trailingAyah && !NON_AYAH_PREFIX.test(normalized)) {
    const ayahNumber = Number(trailingAyah[2]);
    const surahHit = getSurahSuggestions(trailingAyah[1].trim(), 1)[0];
    if (surahHit && surahHit.score === 1 && ayahNumber >= 1) {
      const surahNumber = Number(surahHit.id.replace('surah-', ''));
      return getSurahHref(surahNumber, { ayahNumber });
    }
  }

  // Only auto-navigate for exact surah number, name, slug, or known alias.
  // Topic words (e.g. "mercy", "patience") must always go to /search?q=...
  const surahHit = getSurahSuggestions(query, 1)[0];
  if (surahHit?.href && surahHit.score === 1) return surahHit.href;

  return null;
}

/** Mushaf page references need one API lookup before opening the first verse. */
export function parseQuranPageSearch(raw: string): number | null {
  const normalized = normalizeSearchText(raw);
  const match = normalized.match(/^(?:page|pg|mushaf page|صفحة|صفحه|صفحہ)\s+(\d{1,3})$/i);
  if (!match) return null;
  const pageNumber = Number(match[1]);
  return pageNumber >= 1 && pageNumber <= 604 ? pageNumber : null;
}
