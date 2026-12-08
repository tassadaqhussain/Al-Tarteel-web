'use client';

import { createContext, useContext } from 'react';
import { usePathname } from 'next/navigation';
import { localeFromPathname, type AppLocale } from '@/lib/i18n/app-locales';
import type { UiDict } from '@/lib/i18n/ui/en';

type LocaleState = { locale: AppLocale; ui: UiDict };

const LocaleContext = createContext<LocaleState | null>(null);

/**
 * Carries the request locale (decided on the server from the URL prefix) and
 * that locale's interface dictionary to client components. Localized URLs such
 * as `/fr/tajweed` are rewritten onto the English route, so the pathname alone
 * is not reliable during server rendering.
 */
export function LocaleProvider({
  locale,
  ui,
  children,
}: {
  locale: AppLocale;
  ui: UiDict;
  children: React.ReactNode;
}) {
  return <LocaleContext.Provider value={{ locale, ui }}>{children}</LocaleContext.Provider>;
}

export function useAppLocale(): AppLocale {
  const state = useContext(LocaleContext);
  const pathname = usePathname() || '';
  return state?.locale ?? localeFromPathname(pathname);
}

/** Interface strings for the current locale (missing keys already fall back to English). */
export function useUi(): UiDict {
  const state = useContext(LocaleContext);
  if (!state) throw new Error('useUi must be used inside LocaleProvider');
  return state.ui;
}
