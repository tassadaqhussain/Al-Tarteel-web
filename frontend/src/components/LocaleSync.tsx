'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { isRtlLocale } from '@/lib/i18n/messages';
import { useAppLocale } from '@/components/i18n/LocaleProvider';

/**
 * Keeps `<html lang>` and `<html dir>` strictly synchronized with the URL prefix
 * (`/` = en, `/ur`, `/fr`, …). Never swaps a canonical URL's language based
 * on localStorage, cookies, or browser headers.
 */
export function LocaleSync() {
  const router = useRouter();
  const effectiveLocale = useAppLocale();

  useEffect(() => {
    document.documentElement.lang = effectiveLocale;
    document.documentElement.dir = isRtlLocale(effectiveLocale) ? 'rtl' : 'ltr';
  }, [effectiveLocale]);

  useEffect(() => {
    const onLocaleChanged = () => {
      router.refresh();
    };
    window.addEventListener('qp:locale-changed', onLocaleChanged);
    return () => window.removeEventListener('qp:locale-changed', onLocaleChanged);
  }, [router]);

  return null;
}
