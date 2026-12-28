'use client';

import { getSurahRevelationType } from '@/lib/i18n/surah-intros';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { BookOpen, Check, FileText, Layers, Loader2, Search } from 'lucide-react';
import Link from '@/components/i18n/LocaleLink';
import { useAppLocale, useUi } from '@/components/i18n/LocaleProvider';
import { quranApi } from '@/lib/api';
import { fmt } from '@/lib/i18n/format';
import { localizeHref } from '@/lib/i18n/localize-href';
import { localePath, type ContentLocale } from '@/lib/i18n/content-locales';
import { getSurahLocalizedName } from '@/lib/i18n/surah-localized-names';
import { surahMeaning } from '@/lib/i18n/ui/surah-meaning';
import { JUZ_META } from '@/lib/juz-meta';
import { SURAH_ARABIC, getSurahMeta, getSurahPath } from '@/lib/surah-meta';
import { getSurahAyahCount } from '@/lib/surah-pagination';
import { useReaderLayoutStore, type ReaderNavTab } from '@/stores/readerLayoutStore';
import { cn } from '@/lib/utils';

const SURAHS = Array.from({ length: 114 }, (_, i) => i + 1);
const JUZ = Array.from({ length: 30 }, (_, i) => i + 1);
const PAGES = Array.from({ length: 604 }, (_, i) => i + 1);

export interface NavigationProps {
  surahNumber: number;
  contentLocale: ContentLocale;
  currentJuz: number[];
  currentPage?: number;
  /** Called after a choice, so the phone drawer can close. */
  onNavigate?: () => void;
}

const rowClass = (active: boolean) =>
  cn(
    'flex min-h-14 w-full items-center gap-3 rounded-lg border-s-[3px] px-2.5 py-2 text-start transition-colors',
    active
      ? 'border-[rgb(var(--qr-primary))] bg-[rgb(var(--qr-active))]'
      : 'border-transparent hover:bg-surface-2',
  );

const badgeClass =
  'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[rgb(var(--qr-gold)/0.35)] bg-[rgb(var(--qr-badge))] text-xs font-semibold tabular-nums text-ink';

/** Surah / Juz / Page directory, used by the desktop sidebar and the phone drawer. */
export function QuranNavigationSidebar({
  surahNumber,
  contentLocale,
  currentJuz,
  currentPage,
  onNavigate,
}: NavigationProps) {
  const ui = useUi();
  const appLocale = useAppLocale();
  const router = useRouter();
  const storedTab = useReaderLayoutStore((s) => s.navTab);
  const setTab = useReaderLayoutStore((s) => s.setNavTab);
  const [mounted, setMounted] = useState(false);
  const tab: ReaderNavTab = mounted ? storedTab : 'surah';
  const [query, setQuery] = useState('');
  const [place, setPlace] = useState<'all' | 'makki' | 'madani'>('all');
  const [busyPage, setBusyPage] = useState<number | null>(null);
  const [error, setError] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => setMounted(true), []);

  // Bring the current entry into view inside the list only (never the page).
  useEffect(() => {
    const list = listRef.current;
    const active = list?.querySelector<HTMLElement>('[aria-current]');
    if (!list || !active) return;
    list.scrollTop += active.getBoundingClientRect().top - list.getBoundingClientRect().top - list.clientHeight / 3;
  }, [tab, surahNumber]);

  const surahName = (n: number) =>
    contentLocale === 'en' ? getSurahMeta(n).nameSimple : getSurahLocalizedName(n, contentLocale);

  const surahs = useMemo(() => {
    const q = query.trim().toLowerCase();
    const pool = place === 'all' ? SURAHS : SURAHS.filter((n) => getSurahRevelationType(n) === place);
    if (!q) return pool;
    const bare = (value: string) => value.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
    return pool.filter(
      (n) =>
        String(n) === q ||
        bare(getSurahMeta(n).nameSimple).includes(bare(q)) ||
        bare(surahName(n)).includes(bare(q)) ||
        surahMeaning(ui, n).toLowerCase().includes(q) ||
        (SURAH_ARABIC[n] || '').includes(query.trim()),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, place, ui, contentLocale]);

  const juz = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? JUZ.filter((n) => String(n) === q || JUZ_META[n].name.toLowerCase().includes(q)) : JUZ;
  }, [query]);

  const pages = useMemo(() => {
    const q = query.trim();
    return q ? PAGES.filter((n) => String(n).startsWith(q)) : PAGES;
  }, [query]);

  /** The first verse of a Mushaf page comes from the Quran data, never an estimate. */
  const openPage = async (page: number) => {
    setBusyPage(page);
    setError(false);
    try {
      const [first] = await quranApi.ayahsByPage(page, { limit: 1 });
      if (!first) throw new Error('empty page');
      const surah = first.surahId;
      onNavigate?.();
      if (surah === surahNumber) window.location.hash = `ayah-number-${first.number}`;
      else router.push(localizeHref(appLocale, `${localePath(contentLocale, getSurahPath(surah))}#ayah-number-${first.number}`));
    } catch {
      setError(true);
    } finally {
      setBusyPage(null);
    }
  };

  const tabs: { id: ReaderNavTab; label: string; Icon: typeof BookOpen }[] = [
    { id: 'surah', label: ui.misc.navTabs.surah, Icon: BookOpen },
    { id: 'juz', label: ui.misc.navTabs.juz, Icon: Layers },
    { id: 'page', label: ui.misc.navTabs.page, Icon: FileText },
  ];
  const placeholder = tab === 'surah' ? ui.misc.searchSurah : tab === 'juz' ? ui.misc.searchJuz : ui.misc.searchPage;

  return (
    <nav aria-label={ui.misc.navigateQuran} className="flex h-full min-h-0 flex-col">
      <div role="tablist" className="grid grid-cols-3 gap-1 border-b border-line p-2">
        {tabs.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => {
              setTab(id);
              setQuery('');
            }}
            className={cn(
              'flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-lg text-xs font-semibold transition',
              tab === id ? 'bg-[rgb(var(--qr-active))] text-[rgb(var(--qr-emerald))]' : 'text-ink-muted hover:bg-surface-2 hover:text-ink',
            )}
          >
            <Icon className="h-4 w-4" aria-hidden />
            {label}
          </button>
        ))}
      </div>
      <label className="m-2 flex min-h-11 items-center gap-2 rounded-lg border border-line bg-surface-2/60 px-3 focus-within:border-[var(--accent)]">
        <Search className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          aria-label={placeholder}
          className="min-w-0 flex-1 bg-transparent text-sm text-ink placeholder:text-ink-muted"
        />
      </label>
      {tab === 'surah' && (
        <div className="grid grid-cols-3 gap-1.5 px-2 pb-2">
          {(['all', 'makki', 'madani'] as const).map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={place === id}
              onClick={() => setPlace(id)}
              className={cn(
                'min-h-9 rounded-lg border text-xs font-semibold',
                place === id ? 'border-transparent bg-[var(--accent)] text-[var(--accent-contrast)]' : 'border-line text-ink-2 hover:border-[var(--accent)]',
              )}
            >
              {id === 'all' ? ui.homeV3.allVerses : ui.collection[id]}
            </button>
          ))}
        </div>
      )}
      {error && <p role="status" className="px-3 pb-2 text-xs text-danger">{ui.readerWorkspace.pageFailed}</p>}

      <div ref={listRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 pb-3 [scrollbar-width:thin]">
        {tab === 'surah' &&
          surahs.map((n) => {
            const active = n === surahNumber;
            return (
              <Link
                key={n}
                href={localePath(contentLocale, getSurahPath(n))}
                prefetch={false}
                onClick={onNavigate}
                aria-current={active ? 'page' : undefined}
                className={rowClass(active)}
              >
                <span className={badgeClass}>{n}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-ink">{surahName(n)}</span>
                  <span className="block truncate text-xs text-ink-muted">{surahMeaning(ui, n)}</span>
                </span>
                <span className="shrink-0 text-xs tabular-nums text-ink-muted">
                  {fmt(ui.common.verses, { n: getSurahAyahCount(n) })}
                </span>
                {active && <Check className="h-4 w-4 shrink-0 text-[rgb(var(--qr-primary))]" aria-hidden />}
              </Link>
            );
          })}

        {tab === 'juz' &&
          juz.map((n) => {
            const active = n === currentJuz[0];
            const meta = JUZ_META[n];
            return (
              <Link
                key={n}
                href={`/juz/${n}`}
                prefetch={false}
                onClick={onNavigate}
                aria-current={active ? 'true' : undefined}
                className={rowClass(active)}
              >
                <span className={badgeClass}>{n}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-ink">{fmt(ui.common.juzN, { n })}</span>
                  <span className="block truncate text-xs text-ink-muted" dir="ltr">
                    {meta.startRef} – {meta.endRef}
                  </span>
                </span>
              </Link>
            );
          })}

        {tab === 'page' &&
          pages.map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => void openPage(n)}
              disabled={busyPage !== null}
              aria-current={n === currentPage ? 'true' : undefined}
              className={rowClass(n === currentPage)}
            >
              <span className={badgeClass}>{n}</span>
              <span className="min-w-0 flex-1 text-sm font-medium text-ink">{fmt(ui.misc.pageN, { n })}</span>
              {busyPage === n && <Loader2 className="h-4 w-4 animate-spin text-ink-muted" aria-hidden />}
            </button>
          ))}

        {tab === 'surah' && surahs.length === 0 && (
          <p className="px-3 py-8 text-center text-sm text-ink-muted">{ui.misc.noSurahsFound}</p>
        )}
      </div>
    </nav>
  );
}
