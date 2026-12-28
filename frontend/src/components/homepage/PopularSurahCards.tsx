'use client';

import { ChevronRight } from 'lucide-react';
import Link from '@/components/i18n/LocaleLink';
import { useUi } from '@/components/i18n/LocaleProvider';
import { getSurahMeta, getSurahPath } from '@/lib/surah-meta';
import { getSurahAyahCount } from '@/lib/surah-pagination';
import { surahMeaning } from '@/lib/i18n/ui/surah-meaning';
import { fmt } from '@/lib/i18n/format';
import { SectionHeading } from './SectionHeading';
import { SceneArt, type Scene } from './SceneArt';

const POPULAR: Array<[number, Scene]> = [
  [1, 'kaaba'],
  [2, 'dome'],
  [18, 'palm'],
  [36, 'mosque'],
];

export function PopularSurahCards({ className }: { className?: string }) {
  const ui = useUi();
  return (
    <section aria-labelledby="popular-title" className={`flex flex-col ${className ?? ''}`}>
      <SectionHeading id="popular-title" title={ui.journey.popularSurahs} href="/surahs" action={ui.homeV2.viewAllSurahs} />
      <ul className="grid flex-1 grid-cols-1 gap-3 min-[380px]:grid-cols-2 xl:grid-cols-4">
        {POPULAR.map(([n, scene]) => (
          <li key={n} className="qp-panel qp-card-lift relative flex items-center gap-2.5 p-2.5">
            <span className="shrink-0 overflow-hidden rounded-b-md rounded-t-full border border-[rgb(var(--c-gold))] p-0.5">
              <SceneArt scene={scene} className="block h-24 w-12 rounded-b rounded-t-full sm:w-16 xl:w-14 2xl:h-28" />
            </span>
            <div className="min-w-0 flex-1">
              <Link href={getSurahPath(n)} lang="en" className="qp-heading block whitespace-nowrap font-serif text-[15px] font-bold leading-snug after:absolute after:inset-0 after:rounded-[14px]">
                {getSurahMeta(n).nameSimple}
              </Link>
              <span className="block text-xs text-ink-2">{surahMeaning(ui, n)}</span>
              <span className="mt-4 flex items-center justify-between gap-1 text-xs text-ink">
                {fmt(ui.collection.ayahCount, { n: getSurahAyahCount(n) })}
                <ChevronRight className="h-4 w-4 shrink-0 rtl:rotate-180" aria-hidden />
              </span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
