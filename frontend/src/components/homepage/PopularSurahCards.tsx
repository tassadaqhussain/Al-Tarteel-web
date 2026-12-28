'use client';

import { Play } from 'lucide-react';
import Link from '@/components/i18n/LocaleLink';
import { useUi } from '@/components/i18n/LocaleProvider';
import { startSurahPlayback } from '@/lib/audio/playback';
import { getSurahArabicName, getSurahMeta, getSurahPath } from '@/lib/surah-meta';
import { getSurahAyahCount } from '@/lib/surah-pagination';
import { fmt } from '@/lib/i18n/format';
import { SectionHeading } from './SectionHeading';
import { StarBadge } from './Ornaments';

const POPULAR = [1, 18, 36, 55];

export function PopularSurahCards() {
  const ui = useUi();
  const h = ui.homeV3;
  return (
    <section aria-labelledby="popular-title" className="qp-shell pt-8">
      <SectionHeading id="popular-title" title={ui.journey.popularSurahs} subtitle={h.popularSub} href="/surahs" action={ui.homeV2.viewAllSurahs} />
      <ul className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 lg:grid-cols-4">
        {POPULAR.map((n) => {
          const meta = getSurahMeta(n);
          return (
            <li key={n} className="qp-panel qp-card-lift relative flex items-start gap-3 p-4">
              <StarBadge>{n}</StarBadge>
              <div className="min-w-0 flex-1">
                <Link href={getSurahPath(n)} lang="en" className="qp-heading block truncate font-serif text-lg font-bold after:absolute after:inset-0 after:rounded-[14px]">
                  {meta.nameSimple}
                </Link>
                <span className="block font-arabic text-xl leading-relaxed text-ink" dir="rtl" lang="ar">
                  {getSurahArabicName(n, meta.nameArabic)}
                </span>
                <span className="mt-1 block text-[13px] text-ink-2">{fmt(ui.collection.ayahCount, { n: getSurahAyahCount(n) })}</span>
              </div>
              <button
                type="button"
                onClick={() => void startSurahPlayback({ surahNumber: n, playing: true })}
                aria-label={fmt(ui.journey.playSurah, { name: meta.nameSimple })}
                className="relative z-10 mt-6 flex h-11 w-11 shrink-0 items-center justify-center self-center rounded-full border border-[var(--accent)] text-[var(--accent)] transition hover:bg-[var(--accent)] hover:text-[var(--accent-contrast)]"
              >
                <Play className="h-4 w-4 translate-x-px" aria-hidden />
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
