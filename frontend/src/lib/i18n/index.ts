'use client';

import { useCallback } from 'react';
import type { UiLocale } from '@/stores/settingsStore';
import { useAppLocale, useUi } from '@/components/i18n/LocaleProvider';
import { t, type MessageKey, isRtlLocale } from '@/lib/i18n/messages';

/**
 * UI translation hook. Locale is determined strictly by the URL prefix
 * (`/` = en, `/ur`, `/fr`, `/tr`, …) so canonical English URLs never swap UI
 * language for returning visitors or crawlers.
 */
export function useT() {
  const locale: UiLocale = useAppLocale();
  const overrides = useUi().msg;
  const translate = useCallback(
    (key: MessageKey) => overrides[key] ?? t(locale, key),
    [locale, overrides],
  );
  return {
    t: translate,
    locale,
    isRtl: isRtlLocale(locale),
  };
}
