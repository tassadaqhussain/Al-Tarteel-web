'use client';

import Link from '@/components/i18n/LocaleLink';
import { Play } from 'lucide-react';
import { SurahMedallion } from '@/components/journey/SurahMedallion';
import { useUi } from '@/components/i18n/LocaleProvider';
import { startSurahPlayback } from '@/lib/audio/playback';
import { fmt } from '@/lib/i18n/format';
import { surahMeaning } from '@/lib/i18n/ui/surah-meaning';
import { getSurahArabicName, getSurahPath } from '@/lib/surah-meta';
import { cn } from '@/lib/utils';
import type { SurahLite } from './types';

/** Signature Surah card: medallion, names, meaning, verse count, classification, play. */
export function SurahCard({
  surah,
  view,
  isLastRead,
}: {
  surah: SurahLite;
  view: 'grid' | 'list';
  isLastRead: boolean;
}) {
  const ui = useUi();
  const p = ui.surahsPage;
  const meaning = surahMeaning(ui, surah.number);
  const arabic = getSurahArabicName(surah.number, surah.nameArabic);
  const place =
    surah.revelationPlace === 'makkah' ? p.makki : surah.revelationPlace === 'madinah' ? p.madani : '';
  const showMeaning = meaning && meaning.toLowerCase() !== surah.nameSimple.toLowerCase();

  return (
    <li
      className={cn(
        'group flex items-center gap-3 rounded-xl border bg-surface transition',
        view === 'grid' ? 'px-3.5 py-3' : 'px-3 py-2',
        isLastRead ? 'border-[var(--accent)]' : 'border-line hover:border-[rgb(var(--c-gold))]/70',
      )}
      aria-current={isLastRead ? 'true' : undefined}
    >
      <Link href={getSurahPath(surah.number)} className="flex min-h-11 min-w-0 flex-1 items-center gap-3">
        <SurahMedallion number={surah.number} size={view === 'grid' ? 44 : 38} />
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline justify-between gap-2">
            <span className="truncate text-sm font-semibold text-ink group-hover:text-[var(--accent)]">
              {surah.nameSimple}
            </span>
            <span className="shrink-0 font-arabic text-lg leading-none text-ink-2" dir="rtl" lang="ar">
              {arabic}
            </span>
          </span>
          <span className="mt-0.5 block truncate text-xs text-ink-muted">
            {showMeaning ? `${meaning} · ` : ''}
            {fmt(ui.common.verses, { n: surah.numberOfAyahs })}
            {place && (
              <>
                {' · '}
                <span className="font-medium text-[rgb(var(--qp-gold-text))]">{place}</span>
              </>
            )}
            {isLastRead && <span className="font-semibold text-[var(--accent)]"> · {p.lastRead}</span>}
          </span>
        </span>
      </Link>
      <button
        type="button"
        onClick={() => void startSurahPlayback({ surahNumber: surah.number, playing: true })}
        aria-label={fmt(ui.journey.playSurah, { name: surah.nameSimple })}
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line-strong text-[var(--accent)] transition hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-contrast)]"
      >
        <Play className="h-4 w-4 translate-x-px" aria-hidden />
      </button>
    </li>
  );
}
