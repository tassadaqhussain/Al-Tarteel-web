'use client';

import { useEffect, useState } from 'react';
import { BookOpen, List, Maximize2, Minimize2, Settings } from 'lucide-react';
import { useUi } from '@/components/i18n/LocaleProvider';
import { useSettingsStore, type ReaderViewMode } from '@/stores/settingsStore';
import { ReaderSettingsSheet } from './ReaderSettingsSheet';
import { TajweedLegend } from '@/components/tajweed/TajweedLegend';
import { TajweedRulePopover } from '@/components/tajweed/TajweedRulePopover';
import type { TajweedRule } from '@/lib/tajweed/rules';
import { cn } from '@/lib/utils';
import { useT } from '@/lib/i18n';
import { useReaderCopy } from '@/components/i18n/useReaderCopy';

interface Props {
  activeTranslationCount: number;
  urlHasTranslations?: boolean;
  surahNumber: number;
}

export function ReaderToolbar(_props: Props) {
  const { locale } = useT();
  const copy = useReaderCopy().toolbar;
  const modes: { id: ReaderViewMode; label: string; Icon: typeof List }[] = [
    { id: 'verse', label: copy.verseByVerse, Icon: List },
    { id: 'arabic', label: copy.reading, Icon: BookOpen },
  ];
  const readerViewMode = useSettingsStore((state) => state.readerViewMode);
  const setReaderViewMode = useSettingsStore((state) => state.setReaderViewMode);
  const ui = useUi();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [focus, setFocus] = useState(false);

  // Distraction-free reading: hides the phone bottom navigation (see globals.css) and, where the
  // browser allows, goes full screen. State lives on <html> so it never outlives this page.
  useEffect(() => {
    const root = document.documentElement;
    if (focus) root.setAttribute('data-reader-focus', '1');
    else root.removeAttribute('data-reader-focus');
    return () => root.removeAttribute('data-reader-focus');
  }, [focus]);
  useEffect(() => {
    if (!focus) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFocus(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [focus]);
  const toggleFocus = () => {
    const next = !focus;
    setFocus(next);
    try {
      if (next) void document.documentElement.requestFullscreen?.().catch(() => {});
      else if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
    } catch {
      /* fullscreen is optional */
    }
  };
  const [legendOpen, setLegendOpen] = useState(false);
  const [ruleDetail, setRuleDetail] = useState<TajweedRule | null>(null);

  return (
    <>
      <div className="flex min-w-0 flex-nowrap items-center justify-end gap-3">
        <div
          className="flex shrink-0 flex-nowrap items-center rounded-lg bg-surface-2 p-0.5"
          role="tablist"
          aria-label={copy.readingView}
        >
          {modes.map(({ id, label, Icon }) => {
            const active = id === 'verse' ? readerViewMode === 'verse' : readerViewMode !== 'verse';
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setReaderViewMode(id)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs transition-all sm:px-3',
                  active
                    ? 'bg-surface font-semibold text-ink shadow-xs'
                    : 'font-medium text-ink-muted hover:text-ink'
                )}
              >
                <Icon className="h-3.5 w-3.5 shrink-0 text-ink-3" aria-hidden />
                <span className="hidden sm:inline">{label}</span>
                <span className="sr-only sm:hidden">{label}</span>
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={toggleFocus}
          aria-pressed={focus}
          aria-label={focus ? ui.surahUi.focusOff : ui.surahUi.focusOn}
          title={focus ? ui.surahUi.focusOff : ui.surahUi.focusOn}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-ink-3 transition-colors hover:bg-brand/10 hover:text-brand"
        >
          {focus ? <Minimize2 className="h-4.5 w-4.5" aria-hidden /> : <Maximize2 className="h-4.5 w-4.5" aria-hidden />}
        </button>
        <button
          type="button"
          onClick={() => setSettingsOpen(true)}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-brand hover:bg-brand/10 transition-colors"
          aria-label={copy.readerSettings}
        >
          <Settings className="h-5 w-5" />
        </button>
      </div>
      <ReaderSettingsSheet open={settingsOpen} onOpenChange={setSettingsOpen} />
      <TajweedLegend
        open={legendOpen}
        onOpenChange={setLegendOpen}
        onSelectRule={(rule) => setRuleDetail(rule)}
      />
      <TajweedRulePopover
        open={!!ruleDetail}
        onOpenChange={(o) => {
          if (!o) setRuleDetail(null);
        }}
        rule={ruleDetail}
      />
    </>
  );
}
