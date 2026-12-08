import { surahUi } from '@/lib/i18n/ui/surah-ui';
import { getUi } from '@/lib/i18n/ui/server';
import Link from '@/components/i18n/LocaleLink';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { ContentLocale } from '@/lib/i18n/content-locales';
import { surahPageHref, surahVerseRange } from '@/lib/surah-pagination';

type Props = {
  path: string;
  page: number;
  totalPages: number;
  ayahCount: number;
  surahName: string;
  locale?: ContentLocale;
};

/** Crawlable HTML pagination for long surah verse slices. */
export async function SurahPaginationNav({ path, page, totalPages, ayahCount, surahName, locale = 'en' }: Props) {
  if (totalPages <= 1) return null;

  const { start, end } = surahVerseRange(page, ayahCount);
  const prev = page > 1 ? page - 1 : null;
  const next = page < totalPages ? page + 1 : null;
  const { ui } = await getUi();
  const labels = surahUi(locale, ui).pagination();

  return (
    <nav
      aria-label={`${surahName} verse pages`}
      className="mt-8 flex flex-col items-center gap-3 border-t border-line pt-6"
    >
      <p className="text-xs text-ink-muted">
        {labels.versesOf(start, end, ayahCount)}
      </p>
      <div className="flex flex-wrap items-center justify-center gap-2">
        {prev != null ? (
          <Link
            href={surahPageHref(path, prev)}
            rel="prev"
            className="inline-flex items-center gap-1 rounded-xl border border-line bg-surface px-3 py-2 text-sm text-ink-2 hover:border-emerald-800/40 hover:text-brand"
          >
            <ChevronLeft className="h-4 w-4" />
            {labels.previous}
          </Link>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-xl border border-transparent px-3 py-2 text-sm text-ink-faint">
            <ChevronLeft className="h-4 w-4" />
            {labels.previous}
          </span>
        )}
        <span className="px-2 text-sm font-medium text-ink-3">
          {page} / {totalPages}
        </span>
        {next != null ? (
          <Link
            href={surahPageHref(path, next)}
            rel="next"
            className="inline-flex items-center gap-1 rounded-xl border border-line bg-surface px-3 py-2 text-sm text-ink-2 hover:border-emerald-800/40 hover:text-brand"
          >
            {labels.next}
            <ChevronRight className="h-4 w-4" />
          </Link>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-xl border border-transparent px-3 py-2 text-sm text-ink-faint">
            {labels.next}
            <ChevronRight className="h-4 w-4" />
          </span>
        )}
      </div>
    </nav>
  );
}
