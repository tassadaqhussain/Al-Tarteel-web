'use client';

import { ChevronRight, Play } from 'lucide-react';
import Link from '@/components/i18n/LocaleLink';
import { useUi } from '@/components/i18n/LocaleProvider';
import { startSurahPlayback } from '@/lib/audio/playback';
import { surahMeaning } from '@/lib/i18n/ui/surah-meaning';
import { getSurahArabicName, getSurahMeta, getSurahPath } from '@/lib/surah-meta';
import { getSurahAyahCount } from '@/lib/surah-pagination';
import { fmt } from '@/lib/i18n/format';

export function SurahListItem({ number, note }: { number: number; note?: string }) {
  const ui = useUi();
  const meta = getSurahMeta(number);
  const meaning = surahMeaning(ui, number) || meta.meaning;
  return (
    <li className="qp-row flex min-h-[58px] items-center gap-1 pe-2">
      <Link href={getSurahPath(number)} className="flex min-h-[58px] min-w-0 flex-1 items-center gap-3 ps-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[rgb(var(--qp-teal-soft))] text-[13px] font-semibold tabular-nums text-[rgb(var(--qp-brand))]">
          {String(number).padStart(2, '0')}
        </span>
        <span className="min-w-0 flex-1">
          <span className="qp-heading block truncate text-[15px] font-semibold" lang="en">
            {meta.nameSimple}
          </span>
          <span className="block truncate text-xs text-ink-muted">
            {note ? `${note} · ` : meaning ? `${meaning} · ` : ''}
            {fmt(ui.collection.ayahCount, { n: getSurahAyahCount(number) })}
          </span>
        </span>
        <span className="shrink-0 font-arabic text-xl leading-none text-ink" dir="rtl" lang="ar">
          {getSurahArabicName(number, meta.nameArabic)}
        </span>
      </Link>
      <button
        type="button"
        onClick={() => void startSurahPlayback({ surahNumber: number, playing: true })}
        aria-label={fmt(ui.journey.playSurah, { name: meta.nameSimple })}
        className="flex h-11 w-9 shrink-0 items-center justify-center rounded-full text-[var(--accent)] transition hover:bg-surface-3 sm:w-11"
      >
        <Play className="h-4 w-4" aria-hidden />
      </button>
      <ChevronRight className="h-4 w-4 shrink-0 text-ink-faint rtl:rotate-180" aria-hidden />
    </li>
  );
}
