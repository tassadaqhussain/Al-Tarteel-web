import { getRequestLocale } from '@/lib/i18n/server';
import { getUiDict } from './load';

/** Interface dictionary + locale for the current request (server components). */
export async function getUi() {
  const locale = await getRequestLocale();
  return { locale, ui: getUiDict(locale) };
}
