'use client';

import { forwardRef, type ComponentProps } from 'react';
import NextLink from 'next/link';
import { useAppLocale } from '@/components/i18n/LocaleProvider';
import { localizeHref } from '@/lib/i18n/localize-href';
import { relForHref } from '@/lib/auth-redirect';

type Props = ComponentProps<typeof NextLink>;

/**
 * Drop-in replacement for `next/link` that keeps visitors in their language:
 * on `/fr/...` an internal `href="/tajweed"` becomes `/fr/tajweed`.
 *
 * Links that already carry a locale prefix, external links, hash links, API and
 * admin paths, and language-switch links (those with `hrefLang`) are untouched.
 */
const LocaleLink = forwardRef<HTMLAnchorElement, Props>(function LocaleLink({ href, ...props }, ref) {
  const locale = useAppLocale();
  const localized =
    props.hrefLang || locale === 'en'
      ? href
      : typeof href === 'string'
        ? localizeHref(locale, href)
        : href.pathname
          ? { ...href, pathname: localizeHref(locale, href.pathname) }
          : href;
  const rel = relForHref(typeof href === 'string' ? href : href.pathname, props.rel);
  return <NextLink ref={ref} href={localized} {...props} rel={rel} />;
});

export default LocaleLink;
