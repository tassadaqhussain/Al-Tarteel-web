'use client';

import { useState } from 'react';
import { ArrowRight, ChevronRight } from 'lucide-react';
import Link from '@/components/i18n/LocaleLink';
import { getSurahMeta, getSurahPath } from '@/lib/surah-meta';
import { getSurahAyahCount } from '@/lib/surah-pagination';
import { starPoints } from '@/components/journey/IslamicPattern';
import { cn } from '@/lib/utils';
import { OrnamentalSectionHeading } from './SectionHeading';

const FEATURED_SURAHS = [1, 2, 3, 4] as const;

const FEATURED_JUZ = [
  { number: 1, title: 'Juz 1', arabic: 'الم', range: 'Al-Fātiḥah 1 – Al-Baqarah 141' },
  { number: 2, title: 'Juz 2', arabic: 'سَيَقُولُ', range: 'Al-Baqarah 142 – 252' },
  { number: 3, title: 'Juz 3', arabic: 'تِلْكَ الرُّسُلُ', range: 'Al-Baqarah 253 – Āl ‘Imrān 92' },
  { number: 4, title: 'Juz 4', arabic: 'لَنْ تَنَالُوا', range: 'Āl ‘Imrān 93 – An-Nisā’ 23' },
] as const;

function OctagonNumber({ number }: { number: number }) {
  return (
    <span className="relative flex h-9 w-9 shrink-0 items-center justify-center text-[rgb(var(--c-gold))]">
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <polygon
          points={starPoints(46, 39, 8)}
          fill="rgb(var(--c-surface-2))"
          stroke="currentColor"
          strokeWidth="3.5"
        />
      </svg>
      <span className="relative z-10 font-serif text-xs font-bold text-ink">{number}</span>
    </span>
  );
}

interface ExploreQuranSectionProps {
  verseOfTheDay: React.ReactNode;
}

/**
 * "Explore the Quran" section: tabbed Surah / Juz list on the left,
 * framed Verse of the Day card on the right.
 */
export function ExploreQuranSection({ verseOfTheDay }: ExploreQuranSectionProps) {
  const [tab, setTab] = useState<'surah' | 'juz'>('surah');

  return (
    <section aria-labelledby="explore-quran-heading" className="qp-shell py-8 sm:py-10">
      <OrnamentalSectionHeading
        id="explore-quran-heading"
        title="Explore the Quran"
        subtitle="Browse by Surah or Juz and continue your journey through the Qur'an."
      />

      <div className="mx-auto grid max-w-5xl grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        {/* Left: Surah / Juz switcher + list */}
        <div className="flex flex-col lg:col-span-7">
          <div role="tablist" aria-label="Browse Quran by" className="mb-3 inline-flex w-fit rounded-lg border border-line bg-surface p-1">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'surah'}
              onClick={() => setTab('surah')}
              className={cn(
                'min-h-[38px] rounded-md px-5 text-sm font-semibold transition-colors',
                tab === 'surah'
                  ? 'bg-[#064536] text-[#F8F5EE] dark:bg-[var(--accent)] dark:text-[var(--accent-contrast)]'
                  : 'text-ink-2 hover:text-ink',
              )}
            >
              Surah
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'juz'}
              onClick={() => setTab('juz')}
              className={cn(
                'min-h-[38px] rounded-md px-5 text-sm font-semibold transition-colors',
                tab === 'juz'
                  ? 'bg-[#064536] text-[#F8F5EE] dark:bg-[var(--accent)] dark:text-[var(--accent-contrast)]'
                  : 'text-ink-2 hover:text-ink',
              )}
            >
              Juz
            </button>
          </div>

          <div className="flex flex-1 flex-col justify-between overflow-hidden rounded-xl border border-line bg-surface">
            {tab === 'surah' ? (
              <ul className="divide-y divide-line">
                {FEATURED_SURAHS.map((num) => {
                  const meta = getSurahMeta(num);
                  const verses = getSurahAyahCount(num);
                  return (
                    <li key={num}>
                      <Link
                        href={getSurahPath(num)}
                        className="group flex min-h-[68px] items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-surface-2/60"
                      >
                        <div className="flex min-w-0 items-center gap-3.5">
                          <OctagonNumber number={num} />
                          <div className="min-w-0">
                            <p className="font-serif text-[15px] font-bold text-ink group-hover:text-[var(--accent)]">
                              {meta.nameSimple}
                            </p>
                            <p className="truncate text-xs text-ink-muted">{meta.meaning}</p>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-4">
                          <span className="font-arabic text-xl text-ink" dir="rtl" lang="ar">
                            {meta.nameArabic}
                          </span>
                          <span className="hidden text-xs text-ink-muted sm:inline">
                            {verses} verses
                          </span>
                          <ChevronRight className="h-4 w-4 text-ink-muted transition-transform group-hover:translate-x-0.5 rtl:rotate-180" aria-hidden="true" />
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <ul className="divide-y divide-line">
                {FEATURED_JUZ.map((juz) => (
                  <li key={juz.number}>
                    <Link
                      href={`/juz/${juz.number}`}
                      className="group flex min-h-[68px] items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-surface-2/60"
                    >
                      <div className="flex min-w-0 items-center gap-3.5">
                        <OctagonNumber number={juz.number} />
                        <div className="min-w-0">
                          <p className="font-serif text-[15px] font-bold text-ink group-hover:text-[var(--accent)]">
                            {juz.title}
                          </p>
                          <p className="truncate text-xs text-ink-muted">{juz.range}</p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-3">
                        <span className="font-arabic text-xl text-ink" dir="rtl" lang="ar">
                          {juz.arabic}
                        </span>
                        <ChevronRight className="h-4 w-4 text-ink-muted transition-transform group-hover:translate-x-0.5 rtl:rotate-180" aria-hidden="true" />
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}

            <div className="border-t border-line bg-surface-2/40 px-4 py-2.5 text-end">
              <Link
                href={tab === 'surah' ? '/surahs' : '/juz'}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] hover:underline"
              >
                <span>{tab === 'surah' ? 'Browse all 114 Surahs' : 'Browse all 30 Juz'}</span>
                <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>

        {/* Right: Verse of the Day */}
        <div className="lg:col-span-5">{verseOfTheDay}</div>
      </div>
    </section>
  );
}
