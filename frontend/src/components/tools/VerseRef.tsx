'use client';

import { createContext, useContext, useState, type ReactNode } from 'react';
import Link from '@/components/i18n/LocaleLink';
import { ArrowRight, BookOpen } from 'lucide-react';
import { useUi } from '@/components/i18n/LocaleProvider';
import { getAyahPath } from '@/lib/surah-meta';
import { parseRef } from '@/lib/tools/registry';
import type { ToolVerse } from '@/lib/tools/verses';
import { fmt } from '@/lib/i18n/format';
import { cn } from '@/lib/utils';
import { ToolDialog } from './ToolDialog';

type VerseMap = Record<string, ToolVerse | null>;
const VerseContext = createContext<VerseMap>({});

/** Supplies verses (loaded on the server from the Quran API) to every VerseRef below. */
export function VerseProvider({ verses, children }: { verses: VerseMap; children: ReactNode }) {
  return <VerseContext.Provider value={verses}>{children}</VerseContext.Provider>;
}

/**
 * A reference such as "9:103" that opens the verse in a dialog. The person can
 * read it and close the dialog, or open the full reader and come back: tool
 * entries are persisted locally, so nothing is lost either way.
 */
export function VerseRef({
  refId,
  className,
  children,
  showIcon = true,
}: {
  refId: string;
  className?: string;
  children?: ReactNode;
  showIcon?: boolean;
}) {
  const t = useUi().tools.common;
  const verses = useContext(VerseContext);
  const [open, setOpen] = useState(false);
  const parsed = parseRef(refId);
  if (!parsed) return null;
  const verse = verses[refId] ?? null;
  const name = verse ? `${verse.surahName} ${refId}` : refId;
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className={cn(
          'inline-flex min-h-11 items-center gap-1.5 rounded-md px-1 text-sm font-semibold text-[var(--accent)] underline-offset-2 hover:underline',
          className,
        )}
      >
        {showIcon ? <BookOpen className="h-4 w-4 shrink-0" aria-hidden /> : null}
        <span dir="ltr">{children ?? refId}</span>
      </button>
      <ToolDialog open={open} onOpenChange={setOpen} title={name} description={fmt(t.verseDialogAria, { ref: refId })}>
        {verse ? (
          <figure className="text-center">
            <p lang="ar" dir="rtl" className="font-arabic text-[28px] leading-[2.1] text-ink">
              {verse.arabic}
            </p>
            {verse.translation ? (
              <figcaption className="mt-3 text-[15px] italic leading-7 text-ink-2">{verse.translation}</figcaption>
            ) : null}
            <p className="mt-2 text-xs font-medium text-[rgb(var(--qp-gold-text))]">
              {verse.surahName} {verse.surah}:{verse.ayah} · {t.translationBy}
            </p>
          </figure>
        ) : (
          <p className="text-sm text-ink-2">{t.verseUnavailable}</p>
        )}
        <p className="mt-4 text-xs text-ink-muted">{t.returnNote}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            href={getAyahPath(parsed.surah, parsed.ayah)}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--accent-contrast)] hover:opacity-90"
          >
            {t.readInContext}
            <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden />
          </Link>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="inline-flex min-h-11 items-center rounded-lg border border-line-strong px-4 text-sm font-semibold text-ink hover:bg-surface-3"
          >
            {t.close}
          </button>
        </div>
      </ToolDialog>
    </>
  );
}
