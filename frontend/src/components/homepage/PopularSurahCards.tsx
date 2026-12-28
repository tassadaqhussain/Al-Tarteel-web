'use client';

import { ChevronRight } from 'lucide-react';
import Link from '@/components/i18n/LocaleLink';
import { useUi } from '@/components/i18n/LocaleProvider';
import { getSurahMeta, getSurahPath } from '@/lib/surah-meta';
import { getSurahAyahCount } from '@/lib/surah-pagination';
import { surahMeaning } from '@/lib/i18n/ui/surah-meaning';
import { fmt } from '@/lib/i18n/format';
import { SectionHeading } from './SectionHeading';
import { LessonArt } from './Ornaments';

const POPULAR = [1, 2, 18, 36];

export function PopularSurahCards({ className }: { className?: string }) {
  const ui = useUi();
  return (
    <section aria-labelledby="popular-title" className={`flex flex-col ${className ?? ''}`}>
      <SectionHeading id="popular-title" title={ui.journey.popularSurahs} href="/surahs" action={ui.homeV2.viewAllSurahs} />
      <ul className="grid flex-1 grid-cols-2 gap-3 xl:grid-cols-4">
        {POPULAR.map((n, i) => (
          <li key={n} className="qp-panel qp-card-lift relative flex items-center gap-3 p-3 xl:flex-col xl:items-stretch">
            <LessonArt variant={i} className="h-24 w-14 shrink-0 rounded-t-full rounded-b-md sm:w-16 xl:h-32 xl:w-full xl:flex-1" />
            <div className="min-w-0 flex-1 xl:flex-none">
              <Link href={getSurahPath(n)} lang="en" className="qp-heading block font-serif text-base font-bold leading-snug after:absolute after:inset-0 after:rounded-[14px]">
                {getSurahMeta(n).nameSimple}
              </Link>
              <span className="block truncate text-xs text-ink-2">{surahMeaning(ui, n)}</span>
              <span className="mt-2 flex items-center justify-between gap-1 text-xs text-ink-2">
                {fmt(ui.collection.ayahCount, { n: getSurahAyahCount(n) })}
                <ChevronRight className="h-4 w-4 shrink-0 text-[var(--accent)] rtl:rotate-180" aria-hidden />
              </span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
