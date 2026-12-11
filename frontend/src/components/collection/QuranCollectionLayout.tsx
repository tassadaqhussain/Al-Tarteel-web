'use client';

import { useState, type ReactNode } from 'react';
import { ListMusic, PanelLeft, SlidersHorizontal } from 'lucide-react';
import { useUi } from '@/components/i18n/LocaleProvider';
import { useMounted } from '@/components/journey/useJourney';
import { journeyFontVars } from '@/components/journey/fonts';
import { useMediaQuery } from '@/components/reader/workspace/useMediaQuery';
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import { useCollectionStore, useCollectionView, type CollectionView, type CollectionReadingMode } from '@/stores/collectionStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { useCollection, useReadingView } from './CollectionProvider';
import { CollectionQueue } from './CollectionQueue';
import { CollectionReadingSettings } from './CollectionReadingSettings';
import { MODES, useModeLabels } from './ReadingModeSelector';
import { ReciterButton } from './ReciterButton';
import { goToSection } from './navigation';
import { useTranslationChoice } from './TranslationSwitcher';
import { LOCALE_TEXT_TRANSLATION_SLUG } from '@/lib/i18n/locale-translation-slugs';

/** Page wrapper: collection tokens plus the optional sepia reading surface. */
export function CollectionSurface({ className, children }: { className: string; children: ReactNode }) {
  const mounted = useMounted();
  const sepia = useSettingsStore((s) => s.readerSurface === 'sepia');
  return <div className={cn(className, mounted && sepia && 'qp-sepia')}>{children}</div>;
}

type SheetName = 'settings' | 'queue' | null;

const iconButton =
  'flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-line bg-surface px-3 text-sm font-medium text-ink-2 hover:bg-surface-2';

function ViewSwitch() {
  const c = useUi().collection;
  const { slug } = useCollection();
  const view = useReadingView();
  const setView = useCollectionStore((s) => s.setView);
  const change = (next: CollectionView) => {
    const active = useCollectionView.getState().activeSection;
    setView(slug, next);
    // Stay on the surah being read.
    if (active) goToSection(active);
  };
  const options: { id: CollectionView; label: string }[] = [
    { id: 'focus', label: c.viewFocus },
    { id: 'all', label: c.viewAll },
  ];
  return (
    <div role="radiogroup" aria-label={c.viewLabel} className="inline-flex rounded-lg border border-line bg-surface p-0.5">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          role="radio"
          aria-checked={view === o.id}
          onClick={() => change(o.id)}
          className={cn(
            'min-h-11 rounded-md px-3 text-sm font-medium transition-colors',
            view === o.id ? 'bg-[rgb(var(--qr-active))] text-ink' : 'text-ink-3 hover:text-ink',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Phone toolbar: mode, language, reciter, settings and queue. */
function MobileToolbar({ open }: { open: (s: SheetName) => void }) {
  const c = useUi().collection;
  const mounted = useMounted();
  const { locale } = useCollection();
  const mode = useCollectionStore((s) => s.mode);
  const setMode = useCollectionStore((s) => s.setMode);
  const setTranslation = useCollectionStore((s) => s.setTranslation);
  const choice = useTranslationChoice();
  const labels = useModeLabels();
  const select = 'h-11 min-w-0 flex-1 rounded-lg border border-line bg-surface px-1.5 text-sm text-ink';
  const primary = choice.slug === LOCALE_TEXT_TRANSLATION_SLUG.en || choice.slug === LOCALE_TEXT_TRANSLATION_SLUG.ur;

  return (
    <div className="sticky top-[var(--qr-top)] z-30 -mx-3 flex items-center gap-1.5 border-b border-line bg-[rgb(var(--c-bg))] px-3 py-2 sm:-mx-6 sm:px-6 md:hidden">
      <select aria-label={c.mode} className={select} value={mounted ? mode : 'translation'} onChange={(e) => setMode(e.target.value as CollectionReadingMode)}>
        {MODES.map((m) => (
          <option key={m.id} value={m.id}>
            {labels[m.id]}
          </option>
        ))}
      </select>
      <select
        aria-label={c.translationLanguage}
        className={select}
        value={choice.slug}
        onChange={(e) => {
          const value = e.target.value;
          if (value === 'more') open('settings');
          else setTranslation(locale, { slug: value, language: value === LOCALE_TEXT_TRANSLATION_SLUG.ur ? 'ur' : 'en' });
        }}
      >
        <option value={LOCALE_TEXT_TRANSLATION_SLUG.en}>English</option>
        <option value={LOCALE_TEXT_TRANSLATION_SLUG.ur}>اردو</option>
        {!primary && <option value={choice.slug}>{choice.language.toUpperCase()}</option>}
        <option value="more">{c.moreTranslations}</option>
      </select>
      <ReciterButton compact />
      <button type="button" className={cn(iconButton, 'w-11 px-0')} aria-label={c.settings} aria-haspopup="dialog" onClick={() => open('settings')}>
        <SlidersHorizontal className="h-4 w-4" aria-hidden />
      </button>
      <button type="button" className={cn(iconButton, 'w-11 px-0')} aria-label={c.queue} aria-haspopup="dialog" onClick={() => open('queue')}>
        <ListMusic className="h-4 w-4" aria-hidden />
      </button>
    </div>
  );
}

/**
 * Settings | reader | queue. Phones use sheets, tablets keep the settings column
 * and open the queue as a drawer, wide screens show all three. Both side
 * columns collapse so the reader can take the width.
 */
export function QuranCollectionLayout({ aside, children }: { aside: ReactNode; children: ReactNode }) {
  const c = useUi().collection;
  const mounted = useMounted();
  const leftStored = useCollectionStore((s) => s.leftOpen);
  const rightStored = useCollectionStore((s) => s.rightOpen);
  const setLeft = useCollectionStore((s) => s.setLeftOpen);
  const setRight = useCollectionStore((s) => s.setRightOpen);
  const wide = useMediaQuery('(min-width: 1280px)');
  const tablet = useMediaQuery('(min-width: 768px)');
  const sepia = useSettingsStore((s) => s.readerSurface === 'sepia');
  const [sheet, setSheet] = useState<SheetName>(null);
  const left = mounted ? leftStored : true;
  const right = mounted ? rightStored : true;

  return (
    <>
      <MobileToolbar open={setSheet} />
      <div className="qc-workspace pt-2" data-left={left ? 'open' : 'closed'} data-right={right ? 'open' : 'closed'}>
        <aside aria-label={c.settings} className="qc-aside qc-left self-stretch">
          <div className="qc-sticky qc-card p-3">
            <CollectionReadingSettings />
          </div>
        </aside>

        <div id="collection-reader" tabIndex={-1} className="qc-center qc-anchor outline-none">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <button type="button" className={cn(iconButton, 'hidden md:flex')} aria-pressed={left} onClick={() => setLeft(!left)}>
              <PanelLeft className="h-4 w-4 rtl:-scale-x-100" aria-hidden />
              {c.settingsShort}
            </button>
            <div className="mx-auto">
              <ViewSwitch />
            </div>
            <button
              type="button"
              className={cn(iconButton, 'hidden md:flex')}
              aria-pressed={wide ? right : undefined}
              aria-haspopup={wide ? undefined : 'dialog'}
              onClick={() => (wide ? setRight(!right) : setSheet('queue'))}
            >
              <ListMusic className="h-4 w-4" aria-hidden />
              {c.queueShort}
            </button>
          </div>
          {children}
        </div>

        <aside aria-label={c.queue} className="qc-aside qc-right self-stretch">
          <div className="qc-sticky">
            <div className="qc-card p-3">
              <CollectionQueue />
            </div>
            {aside}
          </div>
        </aside>
      </div>

      <Sheet open={sheet !== null} onOpenChange={(o) => !o && setSheet(null)}>
        <SheetContent
          side={tablet ? 'right' : 'bottom'}
          className={cn(
            'qp-journey qp-collection overflow-y-auto px-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-5',
            journeyFontVars,
            sepia && 'qp-sepia',
            !tablet && 'max-h-[88dvh] rounded-t-2xl',
          )}
        >
          <SheetTitle className="font-serif text-lg font-bold text-ink">{sheet === 'queue' ? c.queue : c.settings}</SheetTitle>
          <SheetDescription className="sr-only">{sheet === 'queue' ? c.queue : c.settings}</SheetDescription>
          <div className="mt-3">{sheet === 'queue' ? <CollectionQueue titled={false} /> : sheet === 'settings' ? <CollectionReadingSettings /> : null}</div>
        </SheetContent>
      </Sheet>
    </>
  );
}
