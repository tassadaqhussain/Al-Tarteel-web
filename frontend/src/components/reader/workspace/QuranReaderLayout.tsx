'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { useUi } from '@/components/i18n/LocaleProvider';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { journeyFontVars } from '@/components/journey/fonts';
import { useReaderLayoutStore } from '@/stores/readerLayoutStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { cn } from '@/lib/utils';
import { QuranNavigationSidebar, type NavigationProps } from './QuranNavigationSidebar';
import { ReadingCompanionPanel, type CompanionProps } from './ReadingCompanionPanel';
import { useMediaQuery } from './useMediaQuery';
import './reader.css';

/** Token scope shared by the page and its portalled overlays. */
function useReaderScope() {
  const sepia = useSettingsStore((s) => s.readerSurface === 'sepia');
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return cn(journeyFontVars, 'qp-journey qp-home qp-reader', mounted && sepia && 'qp-sepia');
}

/** Page root: applies the reader palette (and sepia) around header, workspace and footer. */
export function QuranReaderShell({ children, lang, dir }: { children: ReactNode; lang?: string; dir?: 'ltr' | 'rtl' }) {
  return (
    <div lang={lang} dir={dir} className={cn(useReaderScope(), 'flex min-h-screen flex-col')}>
      {children}
    </div>
  );
}

type Props = Omit<NavigationProps, 'onNavigate' | 'surahNumber'> &
  CompanionProps & { children: ReactNode };

/**
 * Three-column reading workspace. The centre column is passed in as children so
 * the Quran text stays server-rendered; the side panels collapse independently
 * and become drawers on smaller screens.
 */
export function QuranReaderLayout({
  surahNumber,
  contentLocale,
  currentJuz,
  currentPage,
  defaultVerse,
  nextSurah,
  children,
}: Props) {
  const ui = useUi();
  const scope = useReaderScope();
  const {
    navCollapsed,
    companionCollapsed,
    navDrawerOpen,
    companionSheetOpen,
    setNavDrawerOpen,
    setCompanionSheetOpen,
  } = useReaderLayoutStore();
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const isWide = useMediaQuery('(min-width: 1280px)');
  // Stored collapse choices apply after mount so the first paint matches the server.
  const navOpen = isDesktop === null || !navCollapsed;
  const companionOpen = isWide === null || !companionCollapsed;

  useEffect(() => {
    setNavDrawerOpen(false);
    setCompanionSheetOpen(false);
  }, [surahNumber, setNavDrawerOpen, setCompanionSheetOpen]);
  useEffect(() => {
    if (isDesktop) setNavDrawerOpen(false);
    if (isWide) setCompanionSheetOpen(false);
  }, [isDesktop, isWide, setNavDrawerOpen, setCompanionSheetOpen]);

  useEffect(() => {
    if (window.location.hash !== '#tafsir') return;
    useReaderLayoutStore.getState().setCompanionTab('tafsir');
    if (window.matchMedia('(min-width: 1280px)').matches) useReaderLayoutStore.getState().setCompanionCollapsed(false);
    else setCompanionSheetOpen(true);
  }, [setCompanionSheetOpen]);

  const navigation = { surahNumber, contentLocale, currentJuz, currentPage };
  const companion = { surahNumber, defaultVerse, nextSurah };

  return (
    <>
      <div className="qr-workspace pt-3" data-nav={navOpen ? 'open' : 'closed'} data-companion={companionOpen ? 'open' : 'closed'}>
        {navOpen && (
          <aside className="qr-aside qr-aside-nav self-stretch">
            <div className="qr-sticky qr-card overflow-hidden">
              <QuranNavigationSidebar {...navigation} />
            </div>
          </aside>
        )}
        <div className="qr-center">{children}</div>
        {companionOpen && (
          <aside className="qr-aside qr-aside-companion self-stretch" aria-label={ui.readerWorkspace.companion}>
            <div className="qr-sticky overflow-y-auto overscroll-contain [scrollbar-width:thin]">
              {isWide && <ReadingCompanionPanel {...companion} />}
            </div>
          </aside>
        )}
      </div>

      <Sheet open={navDrawerOpen} onOpenChange={setNavDrawerOpen}>
        <SheetContent side="left" showClose={false} className={cn(scope, 'flex w-full max-w-[26rem] flex-col gap-0 p-0 sm:max-w-[26rem]')}>
          <div className="flex items-center justify-between border-b border-line ps-4">
            <SheetTitle className="qp-heading font-serif text-lg">{ui.misc.navigateQuran}</SheetTitle>
            <button type="button" onClick={() => setNavDrawerOpen(false)} aria-label={ui.common.close} className="flex h-12 w-12 items-center justify-center">
              <X className="h-5 w-5" aria-hidden />
            </button>
          </div>
          <div className="min-h-0 flex-1">
            <QuranNavigationSidebar {...navigation} onNavigate={() => setNavDrawerOpen(false)} />
          </div>
        </SheetContent>
      </Sheet>

      <Sheet open={companionSheetOpen} onOpenChange={setCompanionSheetOpen}>
        <SheetContent side="bottom" showClose={false} className={cn(scope, 'flex max-h-[85dvh] flex-col rounded-t-2xl p-0')}>
          <div className="flex items-center justify-between border-b border-line ps-4">
            <SheetTitle className="qp-heading font-serif text-lg">{ui.readerWorkspace.companion}</SheetTitle>
            <button type="button" onClick={() => setCompanionSheetOpen(false)} aria-label={ui.common.close} className="flex h-12 w-12 items-center justify-center">
              <X className="h-5 w-5" aria-hidden />
            </button>
          </div>
          <div className="mx-auto w-full max-w-xl overflow-y-auto p-3 pb-[calc(1rem+env(safe-area-inset-bottom,0px))]">
            <ReadingCompanionPanel {...companion} />
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
