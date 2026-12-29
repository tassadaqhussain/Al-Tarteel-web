'use client';

import { useState } from 'react';
import { ArrowRight, ChevronRight } from 'lucide-react';
import Link from '@/components/i18n/LocaleLink';
import { useUi } from '@/components/i18n/LocaleProvider';
import { useT } from '@/lib/i18n';
import { getSurahMeta, getSurahPath, SURAH_ARABIC } from '@/lib/surah-meta';
import { getSurahAyahCount } from '@/lib/surah-pagination';
import { JUZ_META } from '@/lib/juz-meta';
import { surahMeaning } from '@/lib/i18n/ui/surah-meaning';
import { fmt } from '@/lib/i18n/format';
import { SectionTitle } from './SectionTitle';

const SURAHS = [1, 2, 3, 4];
const JUZ = [1, 2, 3, 4];
const TABS = ['surah', 'juz'] as const;

function Row({ href, n, title, sub, arabic, count }: { href: string; n: number; title: string; sub: string; arabic: string; count?: string }) {
  return (
    <li>
      <Link href={href} className="flex min-h-16 items-center gap-3 px-3 py-2 transition hover:bg-surface-2 sm:px-4">
        <span className="relative flex h-10 w-10 shrink-0 items-center justify-center text-sm font-semibold text-ink">
          <svg aria-hidden viewBox="0 0 40 40" className="absolute inset-0 text-[rgb(var(--c-gold))]" fill="none" stroke="currentColor" strokeWidth="1.3">
            <path d="M20 2l5.3 5.7 7.4-.4-.4 7.4L38 20l-5.700 5.300.4 7.400-7.400-.4L20 38l-5.300-5.700-7.400.4.4-7.400L2 20l5.700-5.300-.4-7.4 7.4.4Z" />
          </svg>
          {n}
        </span>
        <span className="min-w-0 flex-1">
          <span className="qp-heading block truncate font-serif text-base font-bold">{title}</span>
          <span className="block truncate text-xs text-ink-2">{sub}</span>
        </span>
        <span lang="ar" dir="rtl" className="qp-heading shrink-0 font-arabic text-xl">{arabic}</span>
        {count ? <span className="hidden w-20 shrink-0 text-end text-xs text-ink-2 sm:block">{count}</span> : null}
        <ChevronRight className="h-4 w-4 shrink-0 text-ink-2 rtl:rotate-180" aria-hidden />
      </Link>
    </li>
  );
}

/** Surah and Juz tabs beside the verse of the day (passed as children). */
export function ExploreQuran({ children }: { children: React.ReactNode }) {
  const ui = useUi();
  const { t } = useT();
  const h = ui.homeV3;
  const [tab, setTab] = useState<(typeof TABS)[number]>('surah');
  const labels = { surah: ui.common.surah, juz: ui.common.juz };
  const more = 'inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[var(--accent)] hover:underline';

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const next = tab === 'surah' ? 'juz' : 'surah';
    setTab(next);
    document.getElementById(`tab-${next}`)?.focus();
  };

  return (
    <section aria-labelledby="explore-title" className="qp-shell pt-12">
      <SectionTitle id="explore-title" title={h.exploreTitle} sub={h.exploreSub} />
      <div className="mx-auto grid max-w-5xl gap-5 lg:grid-cols-[minmax(0,58fr)_minmax(0,42fr)]">
        <div className="min-w-0">
          <div role="tablist" aria-label={h.exploreTitle} onKeyDown={onKeyDown} className="mb-3 inline-flex overflow-hidden rounded-xl border border-line bg-surface">
            {TABS.map((id) => (
              <button
                key={id}
                id={`tab-${id}`}
                type="button"
                role="tab"
                aria-selected={tab === id}
                aria-controls={`panel-${id}`}
                tabIndex={tab === id ? 0 : -1}
                onClick={() => setTab(id)}
                className={`min-h-11 min-w-28 px-5 text-sm font-semibold transition ${tab === id ? 'bg-[var(--accent)] text-[var(--accent-contrast)]' : 'text-ink hover:bg-surface-2'}`}
              >
                {labels[id]}
              </button>
            ))}
          </div>
          <div role="tabpanel" id="panel-surah" aria-labelledby="tab-surah" hidden={tab !== 'surah'}>
            <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
              {SURAHS.map((n) => (
                <Row key={n} href={getSurahPath(n)} n={n} title={getSurahMeta(n).nameSimple} sub={surahMeaning(ui, n)} arabic={SURAH_ARABIC[n]} count={fmt(ui.common.verses, { n: getSurahAyahCount(n) })} />
              ))}
            </ul>
          </div>
          <div role="tabpanel" id="panel-juz" aria-labelledby="tab-juz" hidden={tab !== 'juz'}>
            <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
              {JUZ.map((n) => (
                <Row key={n} href={`/juz/${n}`} n={n} title={fmt(ui.common.juzN, { n })} sub={`${JUZ_META[n].startRef} – ${JUZ_META[n].endRef}`} arabic={JUZ_META[n].nameArabic} />
              ))}
            </ul>
          </div>
          {/* The two most sought-after chapters stay one click from the home page. */}
          <p className="mt-3 flex flex-wrap items-center gap-2 text-sm">
            <span className="font-semibold text-ink-2">{ui.journey.popularSurahs}:</span>
            {[18, 36].map((n) => (
              <Link key={n} href={getSurahPath(n)} lang="en" className="inline-flex min-h-10 items-center rounded-full border border-line bg-surface px-4 font-medium text-ink hover:border-[rgb(var(--c-gold))]">
                {getSurahMeta(n).nameSimple}
              </Link>
            ))}
          </p>
          <div className="mt-2 flex flex-wrap gap-x-6">
            <Link href={tab === 'surah' ? '/surahs' : '/juz'} className={more}>
              {h.viewAll}
              <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden />
            </Link>
            <Link href="/surahs?sort=revelation" className={more}>{h.byRevelation}</Link>
            <Link href="/bookmarks" className={more}>{t('bookmarks')}</Link>
          </div>
        </div>
        {children}
      </div>
    </section>
  );
}
