import type { UiLocale } from '@/stores/settingsStore';

/**
 * Every interface language the site offers. Each one except English is served
 * under its own URL prefix (`/fr/tajweed`, `/tr/al-mulk`, …), the same model
 * quran.com uses, so the language is part of the address and never depends on
 * cookies or local storage.
 *
 * Server-safe: no client-only imports.
 */
export const APP_LOCALES = [
  'en',
  'ar',
  'bn',
  'fa',
  'fr',
  'hi',
  'id',
  'it',
  'nl',
  'ps',
  'pt',
  'ru',
  'sq',
  'th',
  'tr',
  'ur',
  'zh',
  'ms',
  'es',
  'sw',
  'vi',
] as const satisfies readonly UiLocale[];

export type AppLocale = (typeof APP_LOCALES)[number];

/** Locales that live under a URL prefix (everything except root English). */
export const URL_PREFIX_LOCALES = APP_LOCALES.filter(
  (locale): locale is Exclude<AppLocale, 'en'> => locale !== 'en',
);

/**
 * Locales that also have hand-built route folders (`app/ur`, `app/ps`, `app/fa`)
 * with localized metadata, hreflang and sitemap entries. Any other localized URL
 * is served by rewriting onto the English route with the locale attached.
 */
export const DEDICATED_ROUTE_LOCALES = ['ur', 'ps', 'fa'] as const;

export const RTL_APP_LOCALES: readonly AppLocale[] = ['ar', 'fa', 'ur', 'ps'];

const APP_LOCALE_SET = new Set<string>(APP_LOCALES);
const PREFIX_LOCALE_SET = new Set<string>(URL_PREFIX_LOCALES);

export function isAppLocale(value: string | null | undefined): value is AppLocale {
  return !!value && APP_LOCALE_SET.has(value);
}

export function isUrlPrefixLocale(value: string | null | undefined): value is Exclude<AppLocale, 'en'> {
  return !!value && PREFIX_LOCALE_SET.has(value);
}

export function isRtlAppLocale(locale: string): boolean {
  return (RTL_APP_LOCALES as readonly string[]).includes(locale);
}

/** Locale named by the first path segment, or English for unprefixed paths. */
export function localeFromPathname(pathname: string): AppLocale {
  const first = pathname.split('/').filter(Boolean)[0];
  return isUrlPrefixLocale(first) ? first : 'en';
}

/** Removes a leading locale segment: `/fr/tajweed` → `/tajweed`, `/fr` → `/`. */
export function stripLocalePrefix(pathname: string): string {
  const segments = pathname.split('/').filter(Boolean);
  if (segments.length && isUrlPrefixLocale(segments[0])) {
    const rest = segments.slice(1).join('/');
    return rest ? `/${rest}` : '/';
  }
  return pathname || '/';
}

/** Adds the locale prefix to an unprefixed app path. English stays unprefixed. */
export function withLocalePrefix(locale: AppLocale, path: string): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  if (locale === 'en') return clean;
  return clean === '/' ? `/${locale}` : `/${locale}${clean}`;
}

/** Paths that never get a locale prefix (APIs, admin, files). */
export function isUnlocalizedPath(path: string): boolean {
  return /^\/(api|admin|_next|images|audio|fonts)(\/|$)/.test(path) || /\.[a-z0-9]+$/i.test(path.split('?')[0]);
}
