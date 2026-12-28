'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from '@/components/i18n/LocaleLink';
import { LayoutGrid, List, Languages, Search, SlidersHorizontal, X } from 'lucide-react';
import { SurahMedallion } from '@/components/journey/SurahMedallion';
import { useMounted } from '@/components/journey/useJourney';
import { useUi } from '@/components/i18n/LocaleProvider';
import { TranslationSheet } from '@/components/reader/TranslationSheet';
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet';
import { fmt } from '@/lib/i18n/format';
import { surahMeaning } from '@/lib/i18n/ui/surah-meaning';
import { JUZ_META } from '@/lib/juz-meta';
import { getSurahMeaning } from '@/lib/surah-meta';
import { cn } from '@/lib/utils';
import { useSettingsStore } from '@/stores/settingsStore';
import { SurahCard } from './SurahCard';
import type { CollectionLite, SurahLite } from './types';

type Tab = 'all' | 'juz' | 'featured' | CollectionLite['id'];
type Revelation = 'all' | 'makkah' | 'madinah';
type Sort = 'quran' | 'alpha' | 'revelation';
type View = 'grid' | 'list';

const normalize = (s: string) => s.toLowerCase().replace(/['’`-]/g, '').replace(/\s+/g, ' ').trim();
const VIEW_KEY = 'qp-surah-view';

/**
 * Tabbed Quran directory. All panels are server-rendered into the HTML (hidden when
 * inactive) so every Surah and Juz link stays crawlable; filters run on the client.
 */
export function SurahsExplorer({
  surahs,
  collections,
  featured,
  allExtra,
}: {
  surahs: SurahLite[];
  collections: CollectionLite[];
  /** Server-rendered content of the Featured Verses tab. */
  featured: React.ReactNode;
  /** Server-rendered content shown under the list on the All Surahs tab only. */
  allExtra: React.ReactNode;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const ui = useUi();
  const p = ui.surahsPage;
  const mounted = useMounted();
  const lastRead = useSettingsStore((s) => s.lastRead);
  const lastNumber = mounted ? lastRead?.surahNumber : undefined;

  const [tab, setTab] = useState<Tab>('all');
  const [query, setQuery] = useState('');
  const [revelation, setRevelation] = useState<Revelation>('all');
  const [sort, setSort] = useState<Sort>('quran');
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('sort') === 'revelation') setSort('revelation');
  }, []);
  const [view, setView] = useState<View>('grid');
  const [sheet, setSheet] = useState(false);
  const [translations, setTranslations] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem(VIEW_KEY);
    if (saved === 'grid' || saved === 'list') setView(saved);
    const fromHash = () => {
      const h = window.location.hash.replace('#', '');
      if (h === 'featured-verses') return setTab('featured');
      if (h === 'juz' || h === 'all' || h === 'featured' || collections.some((c) => c.id === h)) setTab(h as Tab);
    };
    fromHash();
    // In-page links to a tab can sit far below it, so bring the tabs into view.
    const onHashChange = () => {
      fromHash();
      sectionRef.current?.scrollIntoView();
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [collections]);

  const changeView = (v: View) => {
    setView(v);
    window.localStorage.setItem(VIEW_KEY, v);
  };

  const tabs: { id: Tab; label: string }[] = [
    { id: 'all', label: p.tabAll },
    { id: 'juz', label: p.tabJuz },
    { id: 'popular', label: p.tabPopular },
    { id: 'friday', label: p.tabFriday },
    { id: 'night', label: p.tabNight },
    { id: 'short', label: p.tabShort },
    { id: 'featured', label: p.tabFeatured },
  ];

  const activeCollection = collections.find((c) => c.id === tab);

  const visible = useMemo(() => {
    let list = surahs;
    if (activeCollection) {
      const set = new Set(activeCollection.numbers);
      list = list.filter((s) => set.has(s.number));
    }
    const raw = query.trim().toLowerCase();
    if (raw) {
      const norm = normalize(raw);
      list = list.filter((s) => {
        const meaning = `${getSurahMeaning(s.number) || ''} ${surahMeaning(ui, s.number)}`.toLowerCase();
        return (
          String(s.number) === raw ||
          s.nameSimple.toLowerCase().includes(raw) ||
          normalize(s.nameSimple).includes(norm) ||
          meaning.includes(raw) ||
          (s.nameArabic && s.nameArabic.includes(raw))
        );
      });
    }
    if (revelation !== 'all') list = list.filter((s) => s.revelationPlace === revelation);
    const sorted = [...list];
    if (sort === 'alpha') sorted.sort((a, b) => a.nameSimple.localeCompare(b.nameSimple, 'en', { sensitivity: 'base' }));
    else if (sort === 'revelation') sorted.sort((a, b) => (a.revelationOrder ?? a.number) - (b.revelationOrder ?? b.number));
    else sorted.sort((a, b) => a.number - b.number);
    return sorted;
  }, [surahs, activeCollection, query, revelation, sort, ui]);

  const reset = () => {
    setQuery('');
    setRevelation('all');
    setSort('quran');
  };
  const filtered = query.trim() !== '' || revelation !== 'all' || sort !== 'quran';

  const seg = (on: boolean) =>
    cn(
      'inline-flex min-h-10 items-center justify-center rounded-lg border px-3 text-xs font-semibold transition',
      on ? 'border-[var(--accent)] bg-surface-3 text-ink' : 'border-line bg-surface text-ink-2 hover:bg-surface-2',
    );
  const select =
    'min-h-10 rounded-lg border border-line bg-surface px-2.5 text-xs font-medium text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent)]';

  const revelationControl = (
    <div role="radiogroup" aria-label={p.revelation} className="flex gap-1.5">
      {(
        [
          ['all', p.filterAll],
          ['makkah', p.filterMakki],
          ['madinah', p.filterMadani],
        ] as const
      ).map(([id, label]) => (
        <button key={id} type="button" role="radio" aria-checked={revelation === id} onClick={() => setRevelation(id)} className={seg(revelation === id)}>
          {label}
        </button>
      ))}
    </div>
  );
  const sortControl = (
    <select aria-label={p.sortLabel} value={sort} onChange={(e) => setSort(e.target.value as Sort)} className={select}>
      <option value="quran">{p.sortQuran}</option>
      <option value="alpha">{p.sortAlpha}</option>
      <option value="revelation">{p.sortRevelation}</option>
    </select>
  );
  const viewControl = (
    <div role="radiogroup" aria-label={p.viewGrid} className="flex gap-1">
      {(
        [
          ['grid', p.viewGrid, LayoutGrid],
          ['list', p.viewList, List],
        ] as const
      ).map(([id, label, Icon]) => (
        <button
          key={id}
          type="button"
          role="radio"
          aria-checked={view === id}
          aria-label={label}
          onClick={() => changeView(id)}
          className={cn(seg(view === id), 'w-10 px-0')}
        >
          <Icon className="h-4 w-4" aria-hidden />
        </button>
      ))}
    </div>
  );

  return (
    <section ref={sectionRef} aria-labelledby="surah-directory-title" className="mt-8 scroll-mt-20">
      <h2 id="surah-directory-title" className="sr-only">
        {p.directoryTitle}
      </h2>

      {/* Quran navigation tabs */}
      <nav aria-label={p.tabsAria} className="border-b border-line">
        <div role="tablist" className="-mb-px flex gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {tabs.map((t) => {
            const on = t.id === tab;
            const cls = cn(
              'inline-flex min-h-11 shrink-0 items-center border-b-2 px-3.5 text-sm font-semibold transition sm:px-4',
              on
                ? 'border-[var(--accent)] text-[var(--accent)]'
                : 'border-transparent text-ink-2 hover:border-[rgb(var(--c-gold))] hover:text-ink',
            );
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={on}
                aria-controls="surah-panel"
                onClick={() => {
                  setTab(t.id);
                  window.history.replaceState(null, '', `#${t.id}`);
                }}
                className={cls}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Search and filter toolbar */}
      <div className={cn('mt-4 flex flex-wrap items-center gap-2.5', (tab === 'juz' || tab === 'featured') && 'hidden')}>
        <div className="relative min-w-0 flex-1 basis-64">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={p.searchPlaceholder}
            aria-label={p.searchLabel}
            className="min-h-11 w-full rounded-lg border border-line bg-surface ps-9 pe-9 text-sm text-ink placeholder:text-ink-faint focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label={ui.surahGrid.clearFilter}
              className="absolute end-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-ink-faint hover:bg-surface-3"
            >
              <X className="h-4 w-4" aria-hidden />
            </button>
          )}
        </div>
        <div className="hidden items-center gap-2.5 md:flex">
          {revelationControl}
          {sortControl}
          {viewControl}
          <button type="button" onClick={() => setTranslations(true)} className={cn(seg(false), 'gap-1.5')}>
            <Languages className="h-4 w-4" aria-hidden />
            {p.translations}
          </button>
        </div>
        <button
          type="button"
          onClick={() => setSheet(true)}
          aria-haspopup="dialog"
          className={cn(seg(filtered), 'min-h-11 gap-1.5 px-3.5 md:hidden')}
        >
          <SlidersHorizontal className="h-4 w-4" aria-hidden />
          {p.filters}
        </button>
      </div>

      <div id="surah-panel" role="tabpanel" className="mt-4">
        {/* Surah list (All + collection tabs) */}
        <div hidden={tab === 'juz' || tab === 'featured'}>
          {activeCollection && (
            <p className="mb-3 text-sm text-ink-3">
              <span className="font-semibold text-ink">{fmt(p.collectionNote, { name: activeCollection.title })}</span>{' '}
              {activeCollection.description}
            </p>
          )}
          <p className="mb-3 text-xs text-ink-muted" aria-live="polite">
            {fmt(p.showing, { n: visible.length })}
          </p>
          {visible.length === 0 ? (
            <div className="rounded-xl border border-dashed border-line bg-surface p-10 text-center">
              <p className="text-sm font-semibold text-ink">{fmt(ui.surahGrid.noMatch, { q: query })}</p>
              <p className="mt-1 text-xs text-ink-muted">{ui.surahGrid.noMatchHint}</p>
              <button type="button" onClick={reset} className="mt-4 min-h-11 rounded-lg bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-contrast)]">
                {ui.surahGrid.resetFilter}
              </button>
            </div>
          ) : (
            <ul
              data-surah-grid
              className={cn(
                'grid grid-cols-[minmax(0,1fr)] gap-3',
                view === 'grid' ? 'sm:grid-cols-2 lg:grid-cols-3' : 'gap-2',
              )}
            >
              {visible.map((s) => (
                <SurahCard key={s.number} surah={s} view={view} isLastRead={lastNumber === s.number} />
              ))}
            </ul>
          )}
        </div>

        <div hidden={tab !== 'all'}>{allExtra}</div>

        <div hidden={tab !== 'featured'}>{featured}</div>

        {/* Juz panel */}
        <div hidden={tab !== 'juz'}>
          <h3 className="font-serif text-xl font-bold text-ink">{p.juzTitle}</h3>
          <ul className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 30 }, (_, i) => JUZ_META[i + 1]).map((j) => (
              <li key={j.number}>
                <Link
                  href={`/juz/${j.number}`}
                  className="group flex min-h-[64px] items-center gap-3 rounded-xl border border-line bg-surface px-3.5 py-3 transition hover:border-[rgb(var(--c-gold))]/70"
                >
                  <SurahMedallion number={j.number} size={44} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-2">
                      <span className="truncate text-sm font-semibold text-ink group-hover:text-[var(--accent)]">
                        {fmt(ui.common.juzN, { n: j.number })} · {j.name}
                      </span>
                      <span className="shrink-0 font-arabic text-lg leading-none text-ink-2" dir="rtl" lang="ar">
                        {j.nameArabic}
                      </span>
                    </span>
                    <span className="block truncate text-xs text-ink-muted">{fmt(p.juzStarts, { ref: j.startRef })}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Mobile filter bottom sheet */}
      <Sheet open={sheet} onOpenChange={setSheet}>
        <SheetContent
          side="bottom"
          className="qp-journey max-h-[85dvh] overflow-y-auto rounded-t-2xl bg-surface-raised px-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-5"
        >
          <SheetTitle className="font-serif text-lg font-bold text-ink">{p.filtersTitle}</SheetTitle>
          <SheetDescription className="sr-only">{p.filtersTitle}</SheetDescription>
          <div className="mt-4 space-y-5">
            <div>
              <p className="qp-eyebrow mb-2">{p.revelation}</p>
              {revelationControl}
            </div>
            <div>
              <p className="qp-eyebrow mb-2">{p.sortLabel}</p>
              {sortControl}
            </div>
            <div>
              <p className="qp-eyebrow mb-2">{p.viewGrid} / {p.viewList}</p>
              {viewControl}
            </div>
            <button type="button" onClick={() => { setSheet(false); setTranslations(true); }} className={cn(seg(false), 'w-full gap-1.5')}>
              <Languages className="h-4 w-4" aria-hidden />
              {p.translations}
            </button>
            <div className="flex gap-2.5">
              <button type="button" onClick={reset} className={cn(seg(false), 'min-h-11 flex-1')}>
                {p.reset}
              </button>
              <button type="button" onClick={() => setSheet(false)} className="min-h-11 flex-[2] rounded-lg bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--accent-contrast)]">
                {p.done}
              </button>
            </div>
          </div>
        </SheetContent>
      </Sheet>
      {translations && <TranslationSheet open={translations} onOpenChange={setTranslations} />}
    </section>
  );
}
