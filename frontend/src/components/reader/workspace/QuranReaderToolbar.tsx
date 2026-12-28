'use client';

import { ReaderPlayerBar } from './ReaderPlayerBar';
import { useEffect, useState, type ReactNode } from 'react';
import { ChevronDown, Languages, Maximize2, Minimize2, PanelLeft, PanelRight, Settings } from 'lucide-react';
import { useUi } from '@/components/i18n/LocaleProvider';
import { useReaderCopy } from '@/components/i18n/useReaderCopy';
import { ReaderSettingsSheet } from '@/components/reader/ReaderSettingsSheet';
import { ReadingProgressBar } from '@/components/reader/ReadingProgressBar';
import { TranslationSheet } from '@/components/reader/TranslationSheet';
import { quranApi } from '@/lib/api';
import { formatTranslatorDisplayName, resolvePrimaryTranslationSlug } from '@/lib/translation-preference';
import { useReaderLayoutStore } from '@/stores/readerLayoutStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { READING_MODES, useReadingMode, type ReadingModeId } from './reading-mode';

interface Props {
  breadcrumbs: ReactNode;
  surahNumber: number;
  surahName: string;
  effectiveTranslations: string;
  /** Name from the first server-rendered verse, so the label is right before hydration. */
  primaryTranslatorName: string | null;
}

/** Distraction-free reading. Returns to the same verse when toggled. */
function useFocusMode() {
  const [focus, setFocus] = useState(false);

  const apply = (next: boolean) => {
    const anchor = Array.from(document.querySelectorAll<HTMLElement>('[data-ayah-id]')).find(
      (el) => el.getBoundingClientRect().bottom > 160,
    );
    const offset = anchor?.getBoundingClientRect().top;
    document.documentElement.toggleAttribute('data-reader-focus', next);
    setFocus(next);
    if (anchor && offset !== undefined && window.scrollY > 0) {
      // Wait for the columns to reflow before putting the verse back.
      window.setTimeout(() => window.scrollBy({ top: anchor.getBoundingClientRect().top - offset, behavior: 'instant' }), 60);
    }
    try {
      if (next) void document.documentElement.requestFullscreen?.().catch(() => {});
      else if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
    } catch {
      /* browser full screen is optional */
    }
  };

  useEffect(() => () => document.documentElement.removeAttribute('data-reader-focus'), []);
  useEffect(() => {
    if (!focus) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.querySelector('[role="dialog"]')) apply(false);
    };
    const onFullscreen = () => {
      if (!document.fullscreenElement) apply(false);
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('fullscreenchange', onFullscreen);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('fullscreenchange', onFullscreen);
    };
  }, [focus]);

  return [focus, () => apply(!focus)] as const;
}

const iconButton =
  'flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-ink-2 transition hover:bg-surface-2 hover:text-[var(--accent)] md:h-9 md:w-9';
const control =
  'inline-flex h-11 min-w-0 items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 text-xs font-semibold text-ink hover:border-[var(--accent)] md:h-9';

/** Compact sticky toolbar above the Surah introduction. */
export function QuranReaderToolbar({ breadcrumbs, surahNumber, surahName, effectiveTranslations, primaryTranslatorName }: Props) {
  const ui = useUi();
  const w = ui.readerWorkspace;
  const copy = useReaderCopy();
  const [mode, setMode] = useReadingMode();
  const [focus, toggleFocus] = useFocusMode();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [translationOpen, setTranslationOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [names, setNames] = useState<Record<string, string>>({});
  const slugs = useSettingsStore((s) => s.translationSlugs);
  const { navCollapsed, companionCollapsed, setNavCollapsed, setCompanionCollapsed, setNavDrawerOpen, setCompanionSheetOpen } =
    useReaderLayoutStore();

  useEffect(() => {
    setMounted(true);
    let cancelled = false;
    quranApi
      .translators()
      .then((list) => {
        if (!cancelled && Array.isArray(list)) setNames(Object.fromEntries(list.map((t) => [t.slug, t.name])));
      })
      .catch(() => {
        /* the slug-derived label is shown instead */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const primary = resolvePrimaryTranslationSlug(mounted ? slugs : [], effectiveTranslations);
  const serverPrimary = resolvePrimaryTranslationSlug([], effectiveTranslations);
  const name =
    names[primary] || (primary === serverPrimary ? primaryTranslatorName : null) || formatTranslatorDisplayName(primary);
  const extra = mounted && slugs.length > 1 ? ` +${slugs.length - 1}` : '';

  const modeLabels: Record<ReadingModeId, string> = {
    translation: w.modeTranslation,
    mushaf: w.modeMushaf,
    words: w.modeWords,
    tajweed: w.modeTajweed,
  };

  const toggleNav = () => {
    if (window.matchMedia('(min-width: 1024px)').matches) setNavCollapsed(!navCollapsed);
    else setNavDrawerOpen(true);
  };
  const toggleCompanion = () => {
    if (window.matchMedia('(min-width: 1280px)').matches) setCompanionCollapsed(!companionCollapsed);
    else setCompanionSheetOpen(true);
  };

  return (
    <>
      <div className="qr-card sticky top-[var(--qr-top)] z-40 mb-3 overflow-hidden">
        <ReaderPlayerBar surahNumber={surahNumber} surahName={surahName} />
        <div className="flex flex-wrap items-center gap-1.5 px-1.5 py-1.5">
          <button type="button" onClick={toggleNav} className={`${iconButton} qr-hide-focus hidden lg:flex`} aria-label={w.toggleNavigation} aria-pressed={mounted ? !navCollapsed : true}>
            <PanelLeft className="h-4 w-4 rtl:-scale-x-100" aria-hidden />
          </button>
          <button type="button" onClick={() => setNavDrawerOpen(true)} className={`${control} flex-1 justify-between md:flex-none lg:hidden`} aria-haspopup="dialog">
            <span className="truncate">
              {surahNumber}. {surahName}
            </span>
            <ChevronDown className="h-3.5 w-3.5 shrink-0" aria-hidden />
          </button>
          <div className="hidden min-w-0 flex-1 overflow-hidden md:block">{breadcrumbs}</div>

          <div className="order-last flex w-full min-w-0 gap-1.5 md:order-none md:w-auto">
            <button type="button" onClick={() => setTranslationOpen(true)} className={`${control} flex-1 md:max-w-[11rem] md:flex-none`} aria-label={`${copy.chapterControls.selectTranslation}: ${name}`} aria-haspopup="dialog">
              <Languages className="h-3.5 w-3.5 shrink-0" aria-hidden />
              <span className="truncate">
                {name}
                {extra}
              </span>
            </button>
            <select
              value={mounted ? mode : 'translation'}
              onChange={(e) => setMode(e.target.value as ReadingModeId)}
              aria-label={w.readingMode}
              className={`${control} flex-1 md:max-w-[9.5rem] md:flex-none`}
            >
              {READING_MODES.map((id) => (
                <option key={id} value={id}>
                  {modeLabels[id]}
                </option>
              ))}
            </select>
          </div>

          <button type="button" onClick={() => setSettingsOpen(true)} className={iconButton} aria-label={copy.toolbar.readerSettings} aria-haspopup="dialog">
            <Settings className="h-4 w-4" aria-hidden />
          </button>
          <button type="button" onClick={toggleFocus} className={iconButton} aria-pressed={focus} aria-label={focus ? ui.surahUi.focusOff : ui.surahUi.focusOn} title={focus ? ui.surahUi.focusOff : ui.surahUi.focusOn}>
            {focus ? <Minimize2 className="h-4 w-4" aria-hidden /> : <Maximize2 className="h-4 w-4" aria-hidden />}
          </button>
          <button type="button" onClick={toggleCompanion} className={`${iconButton} qr-hide-focus`} aria-label={w.toggleCompanion}>
            <PanelRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden />
          </button>
        </div>
        <ReadingProgressBar variant="full" className="h-[3px] bg-transparent" />
      </div>
      <ReaderSettingsSheet open={settingsOpen} onOpenChange={setSettingsOpen} />
      <TranslationSheet open={translationOpen} onOpenChange={setTranslationOpen} />
    </>
  );
}
