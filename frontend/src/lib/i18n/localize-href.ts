import {
  isUnlocalizedPath,
  isUrlPrefixLocale,
  withLocalePrefix,
  type AppLocale,
} from '@/lib/i18n/app-locales';

/**
 * Prefixes an internal href with the visitor's locale. Leaves alone anything
 * that is external, a hash/query-only link, already prefixed, or unlocalized.
 */
export function localizeHref(locale: AppLocale, href: string): string {
  if (locale === 'en' || !href.startsWith('/') || href.startsWith('//')) return href;
  const first = href.split(/[/?#]/).filter(Boolean)[0];
  if (first && isUrlPrefixLocale(first)) return href;
  if (isUnlocalizedPath(href)) return href;
  return withLocalePrefix(locale, href);
}
