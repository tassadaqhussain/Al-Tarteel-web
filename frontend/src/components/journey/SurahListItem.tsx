'use client';

import Link from '@/components/i18n/LocaleLink';
import { Play } from 'lucide-react';
import { getSurahArabicName, getSurahMeta, getSurahPath } from '@/lib/surah-meta';
import { getSurahAyahCount } from '@/lib/surah-pagination';
import { surahMeaning } from '@/lib/i18n/ui/surah-meaning';
import { startSurahPlayback } from '@/lib/audio/playback';
import { useUi } from '@/components/i18n/LocaleProvider';
import { fmt } from '@/lib/i18n/format';
import { SurahMedallion } from './SurahMedallion';

/** Directory row: numbered medallion, English + Arabic names, meaning, verse count, play. */
export function SurahListItem({ number }: { number: number }) {
  const ui = useUi();
  const meta = getSurahMeta(number);
  const arabic = getSurahArabicName(number, meta.nameArabic);
  const meaning = surahMeaning(ui, number);
  const verses = getSurahAyahCount(number);

  return (
    <li className="group flex items-center gap-3 rounded-lg border border-transparent px-2 py-2 transition hover:border-line hover:bg-surface-2">
      <Link href={getSurahPath(number)} className="flex min-h-11 min-w-0 flex-1 items-center gap-3">
        <SurahMedallion number={number} size={44} />
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline justify-between gap-2">
            <span className="truncate text-sm font-semibold text-ink group-hover:text-[var(--accent)]">
              {meta.nameSimple}
            </span>
            <span className="shrink-0 font-arabic text-lg leading-none text-ink-2" dir="rtl" lang="ar">
              {arabic}
            </span>
          </span>
          <span className="block truncate text-xs text-ink-muted">
            {meaning && meaning.toLowerCase() !== meta.nameSimple.toLowerCase() ? `${meaning} · ` : ''}
            {fmt(ui.common.verses, { n: verses })}
          </span>
        </span>
      </Link>
      <button
        type="button"
        onClick={() => void startSurahPlayback({ surahNumber: number, playing: true })}
        aria-label={fmt(ui.journey.playSurah, { name: meta.nameSimple })}
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line-strong text-[var(--accent)] transition hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-contrast)]"
      >
        <Play className="h-4 w-4 translate-x-px" aria-hidden />
      </button>
    </li>
  );
}
