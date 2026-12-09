import type { UiLocale } from '@/stores/settingsStore';
import {
  DEFAULT_CONTENT_LOCALE,
  localePath,
  type ContentLocale,
  type PrefixedLocale,
} from '@/lib/i18n/content-locales';
import { getTopic, isTopicLocale } from '@/lib/topics';
import { hasJuzLocale } from '@/lib/i18n/juz-copy';
import { parseAyahNumber } from '@/lib/surah-pagination';
import { getSurahNumberFromSlug, getSurahPath, getAyahPath } from '@/lib/surah-meta';
import {
  isUnlocalizedPath,
  isUrlPrefixLocale,
  withLocalePrefix,
  type AppLocale,
} from '@/lib/i18n/app-locales';

export const UI_TO_CONTENT_LOCALE: Partial<Record<UiLocale, ContentLocale>> = {
  en: 'en',
  ur: 'ur',
  ps: 'ps',
  fa: 'fa',
};

export function uiLocaleToContentLocale(locale: UiLocale): ContentLocale {
  return UI_TO_CONTENT_LOCALE[locale] ?? 'en';
}

export function isContentLocaleUi(locale: UiLocale): locale is UiLocale & ContentLocale {
  return locale in UI_TO_CONTENT_LOCALE;
}

const KNOWN_APP_SEGMENTS = new Set([
  'search',
  'surahs',
  'surah',
  'juz',
  'bookmarks',
  'settings',
  'profile',
  'my-quran',
  'donate',
  'about',
  'contact',
  'sources',
  'privacy',
  'terms',
  'reciters',
  'feedback',
  'articles',
  'hifz',
  'tajweed',
  'learning-plans',
  'quran-in-year',
  'quran-english-translation',
  'quran-urdu-translation',
  'quran-pashto-translation',
  'quran-persian-translation',
  'quran-transliteration',
  'reading-goal',
  'tools',
  'login',
  'register',
  'forgot-password',
  'reset-password',
  'admin',
  'ur',
  'ps',
  'fa',
]);

export type ParsedPath = {
  localePrefix: Exclude<AppLocale, 'en'> | null;
  segments: string[];
  pathname: string;
};

export function parseAppPath(pathname: string): ParsedPath {
  const segments = pathname.split('/').filter(Boolean);
  const first = segments[0];
  if (first && isUrlPrefixLocale(first)) {
    return {
      localePrefix: first,
      segments: segments.slice(1),
      pathname,
    };
  }
  return { localePrefix: null, segments, pathname };
}

export function getSurahNumberFromPath(pathname: string): number | null {
  const { segments } = parseAppPath(pathname);
  if (segments[0] === 'surah' && segments[1]) {
    const n = parseInt(segments[1], 10);
    return n >= 1 && n <= 114 ? n : null;
  }
  if (segments.length === 1 && !KNOWN_APP_SEGMENTS.has(segments[0])) {
    return getSurahNumberFromSlug(segments[0]);
  }
  return null;
}

export function isReaderPath(pathname: string): boolean {
  const { segments } = parseAppPath(pathname);
  if (segments[0] === 'surah' || segments[0] === 'juz') return true;
  if (segments.length === 1 && !KNOWN_APP_SEGMENTS.has(segments[0])) {
    return getSurahNumberFromSlug(segments[0]) != null;
  }
  return false;
}

export function pathForUiLocale(pathname: string, targetLocale: UiLocale): string {
  const contentLocale = uiLocaleToContentLocale(targetLocale);
  const { segments } = parseAppPath(pathname);
  const search = typeof window !== 'undefined' ? window.location.search : '';

  // Interface-only locales (fr, tr, ar, …): same page, under the locale prefix.
  if (!isContentLocaleUi(targetLocale)) {
    const rest = `/${segments.join('/')}`;
    if (isUnlocalizedPath(rest)) return `${rest}${search}`;
    return `${withLocalePrefix(targetLocale as AppLocale, rest)}${search}`;
  }

  const surahNumber = getSurahNumberFromPath(pathname);
  if (surahNumber) {
    return `${localePath(contentLocale, getSurahPath(surahNumber))}${search}`;
  }

  if (segments[0] === 'juz' && segments[1]) {
    // Only languages with a real localized juz page (JUZ_LOCALES) get a prefixed URL.
    const juzLocale = hasJuzLocale(contentLocale) ? contentLocale : DEFAULT_CONTENT_LOCALE;
    return `${localePath(juzLocale, `/juz/${segments[1]}`)}${search}`;
  }

  if (segments.length === 1 && getTopic(segments[0])) {
    const topicLocale = isTopicLocale(contentLocale) ? contentLocale : DEFAULT_CONTENT_LOCALE;
    return `${localePath(topicLocale, `/${segments[0]}`)}${search}`;
  }

  if (segments.length === 0) {
    return contentLocale === 'en' ? '/' : localePath(contentLocale, '/');
  }

  if (segments.length === 1 && segments[0] === 'surahs') {
    return contentLocale === 'en' ? '/surahs' : localePath(contentLocale, '/');
  }

  if (segments.length === 1 && segments[0] === 'search') {
    return `${contentLocale === 'en' ? '/search' : localePath(contentLocale, '/search')}${search}`;
  }

  if (segments.length === 2) {
    const number = getSurahNumberFromSlug(segments[0]);
    const ayah = number ? parseAyahNumber(segments[1], number) : null;
    if (number && ayah) {
      return `${localePath(contentLocale, getAyahPath(number, ayah))}${search}`;
    }
  }

  if (segments.length === 1 && (segments[0] === 'about' || segments[0] === 'contact')) {
    return `${localePath(contentLocale, `/${segments[0]}`)}${search}`;
  }

  // Shared sections (articles, Tajweed, account pages, …) are served under the
  // locale prefix by rewriting onto the English route (see proxy.ts).
  const rest = `/${segments.join('/')}`;
  if (isUnlocalizedPath(rest)) return `${rest}${search}`;
  return `${withLocalePrefix(contentLocale, rest)}${search}`;
}
