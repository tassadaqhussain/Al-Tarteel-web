'use client';

import { useRef, useState } from 'react';
import { ArrowRight, ChevronRight } from 'lucide-react';
import Link from '@/components/i18n/LocaleLink';
import { useAppLocale, useUi } from '@/components/i18n/LocaleProvider';
import { getSurahArabicName, getSurahMeta, getSurahPath } from '@/lib/surah-meta';
import { getSurahAyahCount } from '@/lib/surah-pagination';
import { getJuzMeta } from '@/lib/juz-meta';
import { getSurahLocalizedName } from '@/lib/i18n/surah-localized-names';
import { surahMeaning } from '@/lib/i18n/ui/surah-meaning';
import { fmt } from '@/lib/i18n/format';
import type { AppLocale } from '@/lib/i18n/app-locales';
import { isPrefixedLocale } from '@/lib/i18n/content-locales';
import { getLandingCopy } from '@/lib/i18n/landing-copy';
import { cn } from '@/lib/utils';
import { OrnamentalSectionHeading } from './SectionHeading';

const FEATURED_SURAHS = [1, 2, 3, 4] as const;
const FEATURED_JUZ = [1, 2, 3, 4] as const;

function RubElHizbNumber({ number }: { number: number }) {
  return (
    <span className="relative flex h-9 w-9 shrink-0 items-center justify-center">
      <svg
        aria-hidden="true"
        viewBox="0 0 40 40"
        className="absolute inset-0 h-full w-full text-[#C5AC78] dark:text-[#8E7A4E]"
        fill="none"
      >
        <rect
          x="8"
          y="8"
          width="24"
          height="24"
          rx="2.5"
          stroke="currentColor"
          strokeWidth="1.25"
          fill="rgb(var(--c-surface))"
        />
        <rect
          x="8"
          y="8"
          width="24"
          height="24"
          rx="2.5"
          transform="rotate(45 20 20)"
          stroke="currentColor"
          strokeWidth="1.25"
          fill="rgb(var(--c-surface))"
        />
      </svg>
      <span className="relative z-10 text-xs font-bold tabular-nums text-[#102F2C] dark:text-[#F6F2E8]">
        {number}
      </span>
    </span>
  );
}

interface ExploreQuranSectionProps {
  verseOfTheDay: React.ReactNode;
  locale?: AppLocale;
}

/**
 * "Explore the Quran" section: tabbed Surah / Juz list on the left,
 * ornate gold-framed Verse of the Day card on the right. Works across all 21 locales.
 */
export function ExploreQuranSection({ verseOfTheDay, locale }: ExploreQuranSectionProps) {
  const ctxLocale = useAppLocale();
  const activeLocale = locale ?? ctxLocale;
  const ui = useUi();
  const c = getLandingCopy(activeLocale, ui);

  const [tab, setTab] = useState<'surah' | 'juz'>('surah');
  const tabListRef = useRef<HTMLDivElement>(null);

  const onTabKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const next = tab === 'surah' ? 'juz' : 'surah';
      setTab(next);
      tabListRef.current?.querySelector<HTMLElement>(`[data-tab="${next}"]`)?.focus();
    }
  };

  return (
    <section
      aria-labelledby="explore-quran-heading"
      className="mx-auto w-full max-w-[1040px] px-4 py-5 sm:px-6 sm:py-6"
    >
      <OrnamentalSectionHeading
        id="explore-quran-heading"
        title={c.exploreTitle}
        subtitle={c.exploreSubtitle}
      />

      <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12 lg:gap-6">
        {/* Left: Surah / Juz switcher + list */}
        <div className="flex flex-col lg:col-span-7">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <div
              ref={tabListRef}
              role="tablist"
              aria-label={c.exploreTitle}
              onKeyDown={onTabKeyDown}
              className="inline-flex rounded-xl border border-[#E2D9C8] bg-white p-1 dark:border-[#294944] dark:bg-[#132522]"
            >
              <button
                type="button"
                role="tab"
                data-tab="surah"
                aria-selected={tab === 'surah'}
                onClick={() => setTab('surah')}
                className={cn(
                  'min-h-[34px] min-w-[92px] rounded-lg px-4 text-sm font-semibold transition-colors',
                  tab === 'surah'
                    ? 'bg-[#123F3B] text-white shadow-sm dark:bg-[#1E5B55]'
                    : 'text-[#52635F] hover:text-[#102F2C] dark:text-[#A5B8B2] dark:hover:text-[#F6F2E8]',
                )}
              >
                {c.tabSurah}
              </button>
              <button
                type="button"
                role="tab"
                data-tab="juz"
                aria-selected={tab === 'juz'}
                onClick={() => setTab('juz')}
                className={cn(
                  'min-h-[34px] min-w-[92px] rounded-lg px-4 text-sm font-semibold transition-colors',
                  tab === 'juz'
                    ? 'bg-[#123F3B] text-white shadow-sm dark:bg-[#1E5B55]'
                    : 'text-[#52635F] hover:text-[#102F2C] dark:text-[#A5B8B2] dark:hover:text-[#F6F2E8]',
                )}
              >
                {c.tabJuz}
              </button>
            </div>

            <Link
              href={tab === 'surah' ? '/surahs' : '/juz'}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#123F3B] transition hover:underline hover:underline-offset-4 dark:text-[#D8BE84] sm:text-[13px]"
            >
              <span>{tab === 'surah' ? c.viewAllSurahs : c.viewAllJuz}</span>
              <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
            </Link>
          </div>

          <div className="flex flex-1 flex-col overflow-hidden rounded-2xl border border-[#E2D9C8] bg-white shadow-[0_2px_10px_rgba(16,47,44,0.03)] dark:border-[#264640] dark:bg-[#132522]">
            {tab === 'surah' ? (
              <ul className="flex flex-1 flex-col divide-y divide-[#EFE8DA] dark:divide-[#213E39]">
                {FEATURED_SURAHS.map((num) => {
                  const meta = getSurahMeta(num);
                  const verses = getSurahAyahCount(num);
                  const displayName = isPrefixedLocale(activeLocale)
                    ? getSurahLocalizedName(num, activeLocale)
                    : activeLocale === 'ar'
                      ? getSurahArabicName(num, meta.nameArabic)
                      : meta.nameSimple;
                  const displaySub = isPrefixedLocale(activeLocale)
                    ? meta.nameSimple
                    : surahMeaning(ui, num) || meta.meaning;
                  return (
                    <li key={num} className="flex-1">
                      <Link
                        href={getSurahPath(num)}
                        className="group flex h-full min-h-[66px] items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-[#FAF8F2] dark:hover:bg-[#19322E] sm:px-5"
                      >
                        <div className="flex min-w-0 items-center gap-3.5">
                          <RubElHizbNumber number={num} />
                          <div className="min-w-0">
                            <p className="truncate font-serif text-[15px] font-bold text-[#102F2C] group-hover:text-[#123F3B] dark:text-[#F6F2E8]">
                              {displayName}
                            </p>
                            <p className="truncate text-xs text-[#52635F] dark:text-[#9CB0AA]">
                              {displaySub}
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-4">
                          {activeLocale !== 'ar' ? (
                            <span
                              className="font-arabic text-[1.35rem] leading-none text-[#102F2C] dark:text-[#F6F2E8]"
                              dir="rtl"
                              lang="ar"
                            >
                              {getSurahArabicName(num, meta.nameArabic)}
                            </span>
                          ) : null}
                          <span className="hidden w-24 text-end text-xs text-[#52635F] dark:text-[#9CB0AA] sm:inline">
                            {fmt(ui.common.verses, { n: verses })}
                          </span>
                          <ChevronRight
                            className="h-4 w-4 text-[#9AA7A3] transition-transform group-hover:translate-x-0.5 group-hover:text-[#123F3B] rtl:rotate-180 dark:group-hover:text-[#D8BE84]"
                            aria-hidden="true"
                          />
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <ul className="flex flex-1 flex-col divide-y divide-[#EFE8DA] dark:divide-[#213E39]">
                {FEATURED_JUZ.map((num) => {
                  const m = getJuzMeta(num);
                  return (
                    <li key={num} className="flex-1">
                      <Link
                        href={`/juz/${num}`}
                        className="group flex h-full min-h-[66px] items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-[#FAF8F2] dark:hover:bg-[#19322E] sm:px-5"
                      >
                        <div className="flex min-w-0 items-center gap-3.5">
                          <RubElHizbNumber number={num} />
                          <div className="min-w-0">
                            <p className="truncate font-serif text-[15px] font-bold text-[#102F2C] group-hover:text-[#123F3B] dark:text-[#F6F2E8]">
                              {fmt(ui.common.juzN, { n: num })}
                            </p>
                            <p className="truncate text-xs text-[#52635F] dark:text-[#9CB0AA]" dir="ltr">
                              {m.startRef} – {m.endRef}
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-3">
                          <span
                            className="font-arabic text-[1.3rem] leading-none text-[#102F2C] dark:text-[#F6F2E8]"
                            dir="rtl"
                            lang="ar"
                          >
                            {m.nameArabic}
                          </span>
                          <ChevronRight
                            className="h-4 w-4 text-[#9AA7A3] transition-transform group-hover:translate-x-0.5 group-hover:text-[#123F3B] rtl:rotate-180 dark:group-hover:text-[#D8BE84]"
                            aria-hidden="true"
                          />
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>

        {/* Right: Ornate Verse of the Day card */}
        <div className="flex lg:col-span-5">{verseOfTheDay}</div>
      </div>
    </section>
  );
}
