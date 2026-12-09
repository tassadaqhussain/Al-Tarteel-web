'use client';

import { useRef, useState } from 'react';
import Link from '@/components/i18n/LocaleLink';
import { ArrowRight, Bookmark } from 'lucide-react';
import { useUi } from '@/components/i18n/LocaleProvider';
import { useBookmarksStore } from '@/stores/bookmarksStore';
import { getJuzMeta } from '@/lib/juz-meta';
import { TOPICS, topicPath } from '@/lib/topics';
import { getAyahPath, getSurahArabicName, getSurahMeta } from '@/lib/surah-meta';
import { fmt } from '@/lib/i18n/format';
import { cn } from '@/lib/utils';
import { SurahListItem } from './SurahListItem';
import { useMounted } from './useJourney';

const SURAHS = [1, 2, 3, 18, 36, 55, 56, 67, 78, 112, 113, 114];
const JUZ = [1, 2, 3, 4, 5, 6, 26, 27, 28, 29, 30];
/** Widely recited references. Only references are shown; verse text lives on the ayah page. */
const VERSES: Array<[number, number]> = [
  [2, 255], [2, 285], [2, 286], [18, 1], [36, 1], [55, 1], [59, 22], [67, 1], [112, 1], [113, 1],
];

type TabId = 'surahs' | 'juz' | 'verses' | 'topics' | 'bookmarks';

export function QuranExploreTabs({ className }: { className?: string }) {
  const ui = useUi();
  const j = ui.journey;
  const mounted = useMounted();
  const bookmarks = useBookmarksStore((s) => s.bookmarks);
  const [tab, setTab] = useState<TabId>('surahs');
  const listRef = useRef<HTMLDivElement>(null);

  const tabs: Array<{ id: TabId; label: string }> = [
    { id: 'surahs', label: j.tabSurahs },
    { id: 'juz', label: j.tabJuz },
    { id: 'verses', label: j.tabVerses },
    { id: 'topics', label: j.tabTopics },
    { id: 'bookmarks', label: j.tabBookmarks },
  ];

  const onKeyDown = (e: React.KeyboardEvent) => {
    const i = tabs.findIndex((t) => t.id === tab);
    const dir = document.documentElement.dir === 'rtl' ? -1 : 1;
    let next = i;
    if (e.key === 'ArrowRight') next = (i + dir + tabs.length) % tabs.length;
    else if (e.key === 'ArrowLeft') next = (i - dir + tabs.length) % tabs.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = tabs.length - 1;
    else return;
    e.preventDefault();
    setTab(tabs[next].id);
    listRef.current?.querySelectorAll<HTMLElement>('[role="tab"]')[next]?.focus();
  };

  const footer: Record<TabId, { href: string; label: string }> = {
    surahs: { href: '/surahs', label: j.viewAllSurahs },
    juz: { href: '/juz', label: j.viewAllJuz },
    verses: { href: '/surahs', label: j.viewAllSurahs },
    topics: { href: '/surahs', label: j.viewAllSurahs },
    bookmarks: { href: '/my-quran', label: j.viewAllBookmarks },
  };

  const rowCls =
    'flex min-h-11 items-center justify-between gap-3 rounded-lg border border-transparent px-3 py-2 text-sm transition hover:border-line hover:bg-surface-2';

  return (
    <section aria-labelledby="explore-title" className={cn('qp-card p-5 sm:p-7', className)}>
      <p className="qp-eyebrow">{j.exploreEyebrow}</p>
      <h2 id="explore-title" className="mt-1 font-serif text-2xl font-bold text-ink sm:text-[1.875rem]">
        {j.exploreTitle}
      </h2>

      <div
        ref={listRef}
        role="tablist"
        aria-label={j.exploreTabsAria}
        onKeyDown={onKeyDown}
        className="-mx-1 mt-4 flex gap-1 overflow-x-auto border-b border-line px-1"
      >
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`explore-tab-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls={`explore-panel-${t.id}`}
            tabIndex={tab === t.id ? 0 : -1}
            onClick={() => setTab(t.id)}
            className={cn(
              '-mb-px min-h-11 shrink-0 whitespace-nowrap border-b-2 px-3.5 text-sm font-semibold transition',
              tab === t.id
                ? 'border-[rgb(var(--c-gold))] text-[var(--accent)]'
                : 'border-transparent text-ink-muted hover:text-ink',
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div
        role="tabpanel"
        id={`explore-panel-${tab}`}
        aria-labelledby={`explore-tab-${tab}`}
        tabIndex={0}
        className="mt-3 min-h-[22rem] focus-visible:outline-none"
      >
        {tab === 'surahs' && (
          <ul className="grid grid-cols-[minmax(0,1fr)] gap-x-4 gap-y-0.5 md:grid-cols-2">
            {SURAHS.map((n) => (
              <SurahListItem key={n} number={n} />
            ))}
          </ul>
        )}

        {tab === 'juz' && (
          <ul className="grid grid-cols-[minmax(0,1fr)] gap-x-4 gap-y-0.5 md:grid-cols-2">
            {JUZ.map((n) => {
              const m = getJuzMeta(n);
              return (
                <li key={n}>
                  <Link href={`/juz/${n}`} className={rowCls}>
                    <span className="min-w-0">
                      <span className="block font-semibold text-ink">{fmt(ui.common.juzN, { n })}</span>
                      <span className="block truncate text-xs text-ink-muted">{m.startRef}</span>
                    </span>
                    <span className="shrink-0 font-arabic text-lg text-ink-2" dir="rtl" lang="ar">
                      {m.nameArabic}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}

        {tab === 'verses' && (
          <ul className="grid grid-cols-[minmax(0,1fr)] gap-x-4 gap-y-0.5 md:grid-cols-2">
            {VERSES.map(([s, a]) => {
              const m = getSurahMeta(s);
              return (
                <li key={`${s}:${a}`}>
                  <Link href={getAyahPath(s, a)} className={rowCls}>
                    <span className="min-w-0">
                      <span className="block font-semibold text-ink">
                        {s === 2 && a === 255 ? j.ayatulKursi : m.nameSimple}
                      </span>
                      <span className="block text-xs text-ink-muted">
                        {m.nameSimple} {s}:{a}
                      </span>
                    </span>
                    <span className="shrink-0 font-arabic text-lg text-ink-2" dir="rtl" lang="ar">
                      {getSurahArabicName(s, m.nameArabic)}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}

        {tab === 'topics' && (
          <ul className="grid grid-cols-[minmax(0,1fr)] gap-x-4 gap-y-0.5 md:grid-cols-2">
            {TOPICS.map((t) => (
              <li key={t.slug}>
                <Link href={topicPath('en', t.slug)} className={rowCls}>
                  <span className="font-semibold text-ink">{ui.topicLabels[t.slug] || t.copy.en.label}</span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-ink-faint rtl:rotate-180" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        )}

        {tab === 'bookmarks' &&
          (!mounted ? (
            <div className="space-y-2" aria-busy="true">
              {[0, 1, 2].map((i) => (
                <div key={i} className="qp-skeleton h-12" />
              ))}
            </div>
          ) : bookmarks.length === 0 ? (
            <div className="flex flex-col items-center px-4 py-10 text-center">
              <Bookmark className="h-8 w-8 text-[rgb(var(--c-gold))]" strokeWidth={1.5} aria-hidden />
              <p className="mt-3 font-semibold text-ink">{j.noBookmarks}</p>
              <p className="mt-1 max-w-xs text-sm text-ink-muted">{j.noBookmarksBody}</p>
              <Link
                href="/surahs"
                className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-contrast)] hover:opacity-90"
              >
                {j.startReadingCta}
              </Link>
            </div>
          ) : (
            <ul className="grid grid-cols-[minmax(0,1fr)] gap-x-4 gap-y-0.5 md:grid-cols-2">
              {[...bookmarks]
                .sort((a, b) => b.createdAt - a.createdAt)
                .slice(0, 10)
                .map((b) => (
                  <li key={b.id}>
                    <Link href={getAyahPath(b.surahNumber, b.ayahNumber)} className={rowCls}>
                      <span className="min-w-0">
                        <span className="block font-semibold text-ink">{b.surahName}</span>
                        <span className="block text-xs text-ink-muted">
                          {b.surahNumber}:{b.ayahNumber}
                        </span>
                      </span>
                      <Bookmark className="h-4 w-4 shrink-0 text-[rgb(var(--c-gold))]" aria-hidden />
                    </Link>
                  </li>
                ))}
            </ul>
          ))}
      </div>

      <div className="mt-4 border-t border-line pt-4">
        <Link
          href={footer[tab].href}
          className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[var(--accent)] hover:underline"
        >
          {footer[tab].label}
          <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden />
        </Link>
      </div>
    </section>
  );
}
