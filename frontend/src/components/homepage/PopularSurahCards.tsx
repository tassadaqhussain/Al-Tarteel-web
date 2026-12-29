'use client';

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
      <SectionHeading id="popular-title" title={ui.journey.popularSurahs} href="/surahs" action={ui.homeV3.viewAll} />
      <ul className="grid flex-1 grid-cols-1 gap-3 min-[380px]:grid-cols-2 xl:grid-cols-4">
        {POPULAR.map(([n, scene]) => (
          <li key={n} className="qp-panel qp-card-lift relative flex flex-col items-center justify-center gap-3 px-3 py-5 text-center">
            <span className="shrink-0 overflow-hidden rounded-b-md rounded-t-full border border-[rgb(var(--c-gold))] p-0.5">
              <SceneArt scene={scene} className="block h-24 w-16 rounded-b rounded-t-full" />
            </span>
            <div className="min-w-0">
              <Link href={getSurahPath(n)} lang="en" className="qp-heading block whitespace-nowrap font-serif text-[15px] font-bold leading-snug after:absolute after:inset-0 after:rounded-[14px]">
                {getSurahMeta(n).nameSimple}
              </Link>
              <span className="block text-xs text-ink-2">{surahMeaning(ui, n)}</span>
              <span className="mt-2 block text-xs text-ink-muted">
                {fmt(ui.common.verses, { n: getSurahAyahCount(n) })}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
