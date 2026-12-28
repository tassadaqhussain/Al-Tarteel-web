'use client';

import { useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { BookOpen, Bookmark, ChevronDown, Layers, Tag } from 'lucide-react';
import { useUi } from '@/components/i18n/LocaleProvider';
import { useMounted } from '@/components/journey/useJourney';
import { useBookmarksStore } from '@/stores/bookmarksStore';
import { getJuzMeta } from '@/lib/juz-meta';
import { TOPICS, topicPath } from '@/lib/topics';
import { getAyahPath, getSurahArabicName, getSurahMeta, getSurahPath, SURAH_ALT_SPELLINGS } from '@/lib/surah-meta';
import { fmt } from '@/lib/i18n/format';
import { cn } from '@/lib/utils';
import { SectionHeading } from './SectionHeading';

type TabId = 'surah' | 'juz' | 'topics' | 'bookmarks';
type Option = { key: string; href: string; label: string; detail?: string; search: string };

const norm = (s: string) => s.toLowerCase().replace(/[\s'’-]+/g, '').replace(/[\u064B-\u065F\u0670]/g, '');

export function QuranExplorer() {
  const ui = useUi();
  const j = ui.journey;
  const h = ui.homeV3;
  const router = useRouter();
  const mounted = useMounted();
  const bookmarks = useBookmarksStore((s) => s.bookmarks);
  const [tab, setTab] = useState<TabId>('surah');
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState<Option | null>(null);
  const [open, setOpen] = useState(false);
  const [cursor, setCursor] = useState(0);
  const tabsRef = useRef<HTMLDivElement>(null);

  const tabs = [
    { id: 'surah' as const, label: ui.homeV2.tabSurah, icon: BookOpen, choose: h.selectSurah, go: h.openSurah },
    { id: 'juz' as const, label: j.tabJuz, icon: Layers, choose: h.selectJuz, go: h.openJuz },
    { id: 'topics' as const, label: j.tabTopics, icon: Tag, choose: h.selectTopic, go: h.openTopic },
    { id: 'bookmarks' as const, label: j.tabBookmarks, icon: Bookmark, choose: h.selectBookmark, go: j.open },
  ];
  const current = tabs.find((t) => t.id === tab)!;

  const options = useMemo<Option[]>(() => {
    if (tab === 'surah') {
      return Array.from({ length: 114 }, (_, i) => {
        const n = i + 1;
        const m = getSurahMeta(n);
        const arabic = getSurahArabicName(n, m.nameArabic);
        return {
          key: `s${n}`,
          href: getSurahPath(n),
          label: `${n}. ${m.nameSimple}`,
          detail: arabic,
          search: norm([n, m.nameSimple, arabic, ...(SURAH_ALT_SPELLINGS[n] ?? [])].join(' ')),
        };
      });
    }
    if (tab === 'juz') {
      return Array.from({ length: 30 }, (_, i) => {
        const n = i + 1;
        const m = getJuzMeta(n);
        const label = fmt(ui.common.juzN, { n });
        return { key: `j${n}`, href: `/juz/${n}`, label, detail: m.nameArabic, search: norm(`${n} ${label} ${m.nameArabic}`) };
      });
    }
    if (tab === 'topics') {
      return TOPICS.map((t) => {
        const label = ui.topicLabels[t.slug] || t.copy.en.label;
        return { key: t.slug, href: topicPath('en', t.slug), label, search: norm(`${label} ${t.copy.en.label}`) };
      });
    }
    if (!mounted) return [];
    return [...bookmarks]
      .sort((a, b) => b.createdAt - a.createdAt)
      .map((b) => ({
        key: b.id,
        href: getAyahPath(b.surahNumber, b.ayahNumber),
        label: `${b.surahName} ${b.surahNumber}:${b.ayahNumber}`,
        search: norm(`${b.surahName} ${b.surahNumber}:${b.ayahNumber}`),
      }));
  }, [tab, mounted, bookmarks, ui]);

  const matches = query ? options.filter((o) => o.search.includes(norm(query))) : options;
  const target = picked ?? (query ? matches[0] : undefined);

  const selectTab = (id: TabId) => {
    setTab(id);
    setQuery('');
    setPicked(null);
    setOpen(false);
  };
  const choose = (o: Option) => {
    setPicked(o);
    setQuery('');
    setOpen(false);
  };

  const onTabKey = (e: React.KeyboardEvent) => {
    const i = tabs.findIndex((t) => t.id === tab);
    const dir = document.documentElement.dir === 'rtl' ? -1 : 1;
    let next = i;
    if (e.key === 'ArrowRight') next = (i + dir + tabs.length) % tabs.length;
    else if (e.key === 'ArrowLeft') next = (i - dir + tabs.length) % tabs.length;
    else return;
    e.preventDefault();
    selectTab(tabs[next].id);
    tabsRef.current?.querySelectorAll<HTMLElement>('[role="tab"]')[next]?.focus();
  };

  const onInputKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      setOpen(true);
      const step = e.key === 'ArrowDown' ? 1 : -1;
      setCursor((c) => (matches.length ? (c + step + matches.length) % matches.length : 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (open && matches[cursor]) choose(matches[cursor]);
      else if (target) router.push(target.href);
    } else if (e.key === 'Escape') setOpen(false);
  };

  return (
    <section aria-labelledby="explore-title" className="qp-shell pt-8">
      <SectionHeading id="explore-title" title={j.exploreTitle} subtitle={h.exploreSub} />
      <div className="qp-panel p-3 sm:p-4">
        <div ref={tabsRef} role="tablist" aria-label={j.exploreTabsAria} onKeyDown={onTabKey} className="grid grid-cols-4 border-b border-line">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              id={`explore-tab-${t.id}`}
              aria-selected={tab === t.id}
              aria-controls="explore-panel"
              tabIndex={tab === t.id ? 0 : -1}
              onClick={() => selectTab(t.id)}
              className={cn(
                'flex min-h-11 min-w-0 flex-col items-center justify-center gap-1 rounded-t-lg px-1 py-1.5 text-xs font-semibold transition-colors sm:flex-row sm:gap-2 sm:text-sm',
                tab === t.id ? 'bg-[var(--accent)] text-[var(--accent-contrast)]' : 'text-ink-2 hover:bg-surface-3',
              )}
            >
              <t.icon className="h-4 w-4 shrink-0" aria-hidden />
              <span className="max-w-full truncate">{t.label}</span>
            </button>
          ))}
        </div>

        <div role="tabpanel" id="explore-panel" aria-labelledby={`explore-tab-${tab}`} className="pt-3">
          {tab === 'bookmarks' && mounted && bookmarks.length === 0 ? (
            <p className="py-2 text-sm text-ink-2">
              <strong className="qp-heading">{j.noBookmarks}.</strong> {j.noBookmarksBody}
            </p>
          ) : (
            <div className="flex flex-col gap-3 md:flex-row">
              <div
                className="relative min-w-0 flex-1"
                onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
                }}
              >
                <input
                  role="combobox"
                  aria-expanded={open}
                  aria-controls="explore-options"
                  aria-autocomplete="list"
                  aria-activedescendant={open && matches[cursor] ? `explore-opt-${matches[cursor].key}` : undefined}
                  aria-label={current.choose}
                  placeholder={current.choose}
                  autoComplete="off"
                  value={open ? query : query || picked?.label || ''}
                  onFocus={() => setOpen(true)}
                  onClick={() => setOpen(true)}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setPicked(null);
                    setCursor(0);
                    setOpen(true);
                  }}
                  onKeyDown={onInputKey}
                  className="min-h-12 w-full rounded-lg border border-line-strong bg-surface pe-10 ps-3 text-base text-ink outline-none focus:border-[var(--accent)]"
                />
                <ChevronDown className="pointer-events-none absolute end-3 top-4 h-4 w-4 text-ink-muted" aria-hidden />
                {open ? (
                  <ul id="explore-options" role="listbox" aria-label={current.choose} className="absolute inset-x-0 top-full z-30 mt-1 max-h-64 overflow-y-auto rounded-lg border border-line bg-surface py-1 shadow-lg">
                    {matches.map((o, i) => (
                      <li
                        key={o.key}
                        id={`explore-opt-${o.key}`}
                        role="option"
                        aria-selected={i === cursor}
                        tabIndex={-1}
                        ref={i === cursor ? (el) => el?.scrollIntoView({ block: 'nearest' }) : undefined}
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => choose(o)}
                        className={cn('flex min-h-11 cursor-pointer items-center justify-between gap-3 px-3 text-sm text-ink hover:bg-surface-3', i === cursor && 'bg-surface-3')}
                      >
                        <span className="truncate">{o.label}</span>
                        {o.detail ? <span className="font-arabic text-lg" dir="rtl" lang="ar">{o.detail}</span> : null}
                      </li>
                    ))}
                    {matches.length === 0 ? <li className="px-3 py-2 text-sm text-ink-muted">{h.noMatch}</li> : null}
                  </ul>
                ) : null}
              </div>
              <button
                type="button"
                disabled={!target}
                onClick={() => target && router.push(target.href)}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-8 text-sm font-semibold text-[var(--accent-contrast)] transition hover:bg-[rgb(var(--qp-brand))] disabled:opacity-60 md:w-1/3"
              >
                <BookOpen className="h-4 w-4" aria-hidden />
                {current.go}
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
