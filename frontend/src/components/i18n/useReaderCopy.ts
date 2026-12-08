'use client';

import { useMemo } from 'react';
import { useT } from '@/lib/i18n';
import { getReaderUiStrings } from '@/lib/i18n/reader-ui-strings';
import { overlayCopy } from '@/lib/i18n/ui/overlay';
import { useUi } from './LocaleProvider';

/** Reader UI copy for the current locale, with dictionary overrides for interface-only locales. */
export function useReaderCopy() {
  const { locale } = useT();
  const ui = useUi();
  return useMemo(() => overlayCopy(getReaderUiStrings(locale), ui.readerUi), [locale, ui]);
}
