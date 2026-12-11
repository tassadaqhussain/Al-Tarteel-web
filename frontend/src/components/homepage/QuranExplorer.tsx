'use client';

import { useRef, useState } from 'react';
import { Bookmark, ChevronRight } from 'lucide-react';
import Link from '@/components/i18n/LocaleLink';
import { useUi } from '@/components/i18n/LocaleProvider';
import { useMounted } from '@/components/journey/useJourney';
import { useBookmarksStore } from '@/stores/bookmarksStore';
import { getJuzMeta } from '@/lib/juz-meta';
import { TOPICS, topicPath } from '@/lib/topics';
import { getAyahPath } from '@/lib/surah-meta';
import { fmt } from '@/lib/i18n/format';
import { cn } from '@/lib/utils';
import { SurahListItem } from './SurahListItem';

const SURAHS = [1, 2, 18, 36, 55, 67];
const JUZ = [1, 2, 3, 28, 29, 30];

/** First surahs in order of revelation, from the Quran API (never typed in here). */
export type RevelationEntry = { number: number; place: string };

type TabId = 'surah' | 'juz' | 'revelation' | 'topics' | 'bookmarks';

function Row({ href, title, sub, extra }: { href: string; title: string; sub?: string; extra?: React.ReactNode }) {
  return (
    <li>
      <Link href={href} className="qp-row flex min-h-[58px] items-center gap-3 px-3">
        <span className="min-w-0 flex-1">
          <span className="qp-heading block truncate text-[15px] font-semibold">{title}</span>
          {sub ? <span className="block truncate text-xs text-ink-muted">{sub}</span> : null}
        </span>
        {extra}
        <ChevronRight className="h-4 w-4 shrink-0 text-ink-faint rtl:rotate-180" aria-hidden />
      </Link>
    </li>
  );
}

export function QuranExplorer({ revelation, className }: { revelation: RevelationEntry[]; className?: string }) {
  const ui = useUi();
  const j = ui.journey;
  const mounted = useMounted();
  const bookmarks = useBookmarksStore((s) => s.bookmarks);
  const [tab, setTab] = useState<TabId>('surah');
  const listRef = useRef<HTMLDivElement>(null);

  const tabs: Array<{ id: TabId; label: string }> = [
    { id: 'surah', label: ui.homeV2.tabSurah },
    { id: 'juz', label: j.tabJuz },
    { id: 'revelation', label: ui.homeV2.tabRevelation },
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

  const action = {
    surah: { href: '/surahs', label: ui.homeV2.viewAllSurahs },
    juz: { href: '/juz', label: j.viewAllJuz },
    revelation: { href: '/surahs', label: ui.homeV2.viewAllSurahs },
    topics: { href: '/surahs', label: ui.homeV2.viewAllSurahs },
    bookmarks: { href: '/my-quran', label: j.viewAllBookmarks },
  }[tab];

  const list = 'divide-y divide-line';

  return (
    <section aria-labelledby="explore-title" className={cn('flex min-w-0 flex-col', className)}>
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-3">
        <h2 id="explore-title" className="qp-heading font-serif text-[1.375rem] font-bold sm:text-[1.625rem]">
          {j.exploreTitle}
        </h2>
        <Link href={action.href} className="qp-action">
          {action.label}
        </Link>
      </div>

      <div
        ref={listRef}
        role="tablist"
        aria-label={j.exploreTabsAria}
        onKeyDown={onKeyDown}
        className="qp-no-scrollbar mt-1 flex gap-1 overflow-x-auto border-b border-line"
      >
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`explore-tab-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls="explore-panel"
            tabIndex={tab === t.id ? 0 : -1}
            onClick={() => setTab(t.id)}
            className={cn(
              'min-h-11 shrink-0 whitespace-nowrap border-b-2 px-3 text-sm font-medium transition-colors',
              tab === t.id ? 'border-[rgb(var(--qp-teal))] text-[var(--accent)]' : 'border-transparent text-ink-muted hover:text-ink',
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div
        role="tabpanel"
        id="explore-panel"
        aria-labelledby={`explore-tab-${tab}`}
        tabIndex={0}
        className="qp-panel mt-3 min-h-[348px] flex-1 overflow-hidden"
      >
        {tab === 'surah' && (
          <ul className={list}>
            {SURAHS.map((n) => (
              <SurahListItem key={n} number={n} />
            ))}
          </ul>
        )}

        {tab === 'juz' && (
          <ul className={list}>
            {JUZ.map((n) => {
              const m = getJuzMeta(n);
              return (
                <Row
                  key={n}
                  href={`/juz/${n}`}
                  title={fmt(ui.common.juzN, { n })}
                  sub={`${m.startRef} – ${m.endRef}`}
                  extra={
                    <span className="shrink-0 font-arabic text-lg text-ink" dir="rtl" lang="ar">
                      {m.nameArabic}
                    </span>
                  }
                />
              );
            })}
          </ul>
        )}

        {tab === 'revelation' &&
          (revelation.length ? (
            <ul className={list}>
              {revelation.map((r) => (
                <SurahListItem
                  key={r.number}
                  number={r.number}
                  note={r.place.startsWith('mad') ? ui.surahsPage.madani : ui.surahsPage.makki}
                />
              ))}
            </ul>
          ) : (
            <p className="px-4 py-10 text-center text-sm text-ink-muted">{ui.homeV2.revelationUnavailable}</p>
          ))}

        {tab === 'topics' && (
          <ul className={list}>
            {TOPICS.slice(0, 6).map((t) => (
              <Row key={t.slug} href={topicPath('en', t.slug)} title={ui.topicLabels[t.slug] || t.copy.en.label} />
            ))}
          </ul>
        )}

        {tab === 'bookmarks' &&
          (!mounted ? (
            <div className="space-y-2 p-3" aria-busy="true">
              {[0, 1, 2].map((i) => (
                <div key={i} className="qp-skeleton h-12" />
              ))}
            </div>
          ) : bookmarks.length === 0 ? (
            <div className="flex flex-col items-center px-4 py-12 text-center">
              <Bookmark className="h-7 w-7 text-[rgb(var(--qp-teal))]" strokeWidth={1.5} aria-hidden />
              <p className="qp-heading mt-3 font-semibold">{j.noBookmarks}</p>
              <p className="mt-1 max-w-xs text-sm text-ink-muted">{j.noBookmarksBody}</p>
              <Link href="/surahs" className="qp-action mt-2">
                {j.startReadingCta}
              </Link>
            </div>
          ) : (
            <ul className={list}>
              {[...bookmarks]
                .sort((a, b) => b.createdAt - a.createdAt)
                .slice(0, 6)
                .map((b) => (
                  <Row
                    key={b.id}
                    href={getAyahPath(b.surahNumber, b.ayahNumber)}
                    title={b.surahName}
                    sub={`${b.surahNumber}:${b.ayahNumber}`}
                  />
                ))}
            </ul>
          ))}
      </div>
    </section>
  );
}
