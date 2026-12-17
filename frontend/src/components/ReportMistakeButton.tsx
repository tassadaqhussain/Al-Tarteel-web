'use client';
import { localizeHref } from '@/lib/i18n/localize-href';
import { useAppLocale } from '@/components/i18n/LocaleProvider';
import { surahUi } from '@/lib/i18n/ui/surah-ui';
import { useUi } from '@/components/i18n/LocaleProvider';

import { useRouter } from 'next/navigation';
import { Flag } from 'lucide-react';
import { cn } from '@/lib/utils';
import { DEFAULT_CONTENT_LOCALE, type ContentLocale } from '@/lib/i18n/content-locales';

interface Props {
  surahNumber: number;
  ayahNumber?: number;
  locale?: ContentLocale;
  className?: string;
}

/**
 * Client-side navigation button to `/contact?type=mistake&ref=...`.
 * Rendered as a `<button>` rather than `<a href>` so crawlers do not waste
 * crawl budget on parameterized contact URLs across 6,000+ pages.
 */
export function ReportMistakeButton({
  surahNumber,
  ayahNumber,
  locale = DEFAULT_CONTENT_LOCALE,
  className,
}: Props) {
  const router = useRouter();
  const ui = useUi();
  const appLocale = useAppLocale();
  const ref = ayahNumber ? `${surahNumber}:${ayahNumber}` : String(surahNumber);

  return (
    <button
      type="button"
      onClick={() => router.push(localizeHref(appLocale, `/contact?type=mistake&ref=${encodeURIComponent(ref)}`))}
      className={cn(
        'inline-flex min-h-8 items-center gap-1.5 text-xs font-medium text-ink-muted transition hover:text-[var(--accent)]',
        className,
      )}
    >
      <Flag className="h-3.5 w-3.5" aria-hidden />
      {surahUi(locale, ui).reportMistake()}
    </button>
  );
}
