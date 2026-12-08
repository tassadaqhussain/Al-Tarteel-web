import type { AppLocale } from '@/lib/i18n/app-locales';
import type { DeepPartial } from './types';
import { en, type UiDict } from './en';
import { ar } from './locales/ar';
import { bn } from './locales/bn';
import { es } from './locales/es';
import { fa } from './locales/fa';
import { fr } from './locales/fr';
import { hi } from './locales/hi';
import { id } from './locales/id';
import { it } from './locales/it';
import { ms } from './locales/ms';
import { nl } from './locales/nl';
import { ps } from './locales/ps';
import { pt } from './locales/pt';
import { ru } from './locales/ru';
import { sq } from './locales/sq';
import { sw } from './locales/sw';
import { th } from './locales/th';
import { tr } from './locales/tr';
import { ur } from './locales/ur';
import { vi } from './locales/vi';
import { zh } from './locales/zh';
import { SURAH_MEANINGS_BY_LOCALE } from './surah-meanings';

/**
 * Server-only loader for interface strings. Client components never import
 * this file: the root layout passes the current locale's dictionary down
 * through `LocaleProvider`, so a page only ships its own language.
 */
const LOCALES: Record<Exclude<AppLocale, 'en'>, DeepPartial<UiDict>> = {
  ar, bn, es, fa, fr, hi, id, it, ms, nl, ps, pt, ru, sq, sw, th, tr, ur, vi, zh,
};

function merge<T>(base: T, override: unknown): T {
  if (!override || typeof override !== 'object') return base;
  if (Array.isArray(base)) {
    // Lists (e.g. suggestion chips) merge item by item and stay arrays.
    const over = override as unknown[];
    return base.map((item, i) => {
      const value = over[i];
      if (value == null || value === '') return item;
      return typeof value === 'object' && item && typeof item === 'object' ? merge(item, value) : value;
    }) as T;
  }
  const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const [key, value] of Object.entries(override as Record<string, unknown>)) {
    if (value == null || value === '') continue;
    const current = out[key];
    out[key] =
      typeof value === 'object' && current && typeof current === 'object'
        ? merge(current, value)
        : value;
  }
  return out as T;
}

const cache = new Map<AppLocale, UiDict>();

/** Full dictionary for a locale; missing keys fall back to English. */
export function getUiDict(locale: AppLocale): UiDict {
  if (locale === 'en') return en;
  let dict = cache.get(locale);
  if (!dict) {
    dict = merge(en as UiDict, LOCALES[locale]);
    const meanings = SURAH_MEANINGS_BY_LOCALE[locale];
    if (meanings) dict = { ...dict, surahMeanings: { ...meanings, ...dict.surahMeanings } };
    cache.set(locale, dict);
  }
  return dict;
}
