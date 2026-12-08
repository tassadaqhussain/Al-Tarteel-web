import { headers } from 'next/headers';
import { isAppLocale, type AppLocale } from '@/lib/i18n/app-locales';

/** Locale of the current request, set by `proxy.ts` from the URL prefix. */
export async function getRequestLocale(): Promise<AppLocale> {
  const value = (await headers()).get('x-qp-locale');
  return isAppLocale(value) ? value : 'en';
}
