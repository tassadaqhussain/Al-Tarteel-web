'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronUp, ListMusic, Mic2, MoreHorizontal, X } from 'lucide-react';
import { useAudioStore } from '@/stores/audioStore';
import { ReciterSheet } from '@/components/reader/ReciterSheet';
import { journeyFontVars } from '@/components/journey/fonts';
import { cn } from '@/lib/utils';
import { CornerOrnaments, SurahNumberBadge } from './artwork';
import { ModeButton, PlaybackProgress, PlayButton, RepeatButton, SkipButton, VolumeControl } from './controls';
import { NowPlaying } from './NowPlaying';
import { PlayerPanel, type PanelName } from './PlayerPanel';
import { usePlayer, type Player } from './usePlayer';
import './audio-player.css';

const AUDIO_BAR_HEIGHT_VAR = '--audio-bar-height';

type Actions = {
  expand: () => void;
  panel: (name: PanelName) => void;
  reciter: () => void;
  mode: () => void;
  close: () => void;
};

/** Phone: one compact row above the bottom navigation. */
function MobileMiniPlayer({ player, actions }: { player: Player; actions: Actions }) {
  const { pl, surah, surahNumber, reciterName, playbackNotice, progress } = player;
  return (
    <div className="qpa-mini overflow-hidden pb-[var(--qp-player-safe,env(safe-area-inset-bottom,0px))] md:hidden">
      <div className="h-[3px] w-full bg-[var(--qpa-track)]" aria-hidden>
        <div className="h-full bg-[var(--qpa-gold)]" style={{ width: `${progress.playedPct}%` }} />
      </div>
      <div className="flex h-[72px] items-center gap-1 px-3">
        <button
          type="button"
          onClick={actions.expand}
          className="flex min-h-14 min-w-0 flex-1 items-center gap-3 text-start"
        >
          <SurahNumberBadge number={surahNumber} className="h-[46px] w-10" />
          <span className="min-w-0">
            <span className="font-serif block truncate text-[15px] text-[var(--qpa-text)]">{surah.nameSimple}</span>
            <span
              className={cn(
                'block truncate text-xs',
                playbackNotice ? 'font-medium text-[var(--qpa-gold-hi)]' : 'text-[var(--qpa-text-2)]',
              )}
              role={playbackNotice ? 'status' : undefined}
            >
              {playbackNotice ?? reciterName}
            </span>
          </span>
          <span className="sr-only">{pl.expand}</span>
        </button>
        <PlayButton player={player} className="h-11 w-11" />
        <SkipButton player={player} direction="next" />
        <button type="button" onClick={actions.expand} className="qpa-icon !w-9" aria-label={pl.expand}>
          <ChevronUp className="h-5 w-5" aria-hidden />
        </button>
      </div>
    </div>
  );
}

/**
 * Tablet and desktop: badge, then two rows (details / controls / settings over
 * the timeline). Tablet keeps previous, play, next; the rest sits under More.
 */
function DesktopAudioBar({ player, actions }: { player: Player; actions: Actions }) {
  const { au, pl, surah, surahNumber, ayahLabel, reciterName, reciterStyle, playbackNotice } = player;
  return (
    <div className="qpa-bar relative mx-auto hidden w-[min(1200px,calc(100vw-3rem))] items-center gap-3 px-4 py-2.5 md:flex lg:gap-4">
      <span aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-[18px]">
        <CornerOrnaments corners={['top-start', 'bottom-end']} />
      </span>
      <SurahNumberBadge number={surahNumber} className="relative h-[60px] w-[52px] lg:h-[72px] lg:w-[62px]" />
      <span className="h-16 w-px shrink-0 bg-[var(--qpa-divider)]" aria-hidden />

      <div className="relative min-w-0 flex-1">
        <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 lg:gap-3">
          <div className="min-w-0">
            <p className="flex min-w-0 items-baseline gap-2">
              <span className="font-serif truncate text-lg leading-tight text-[var(--qpa-text)]">{surah.nameSimple}</span>
              <span className="hidden shrink-0 text-xs text-[var(--qpa-text-muted)] lg:inline">{ayahLabel}</span>
            </p>
            <div className="flex min-w-0 items-center gap-2">
              <button
                type="button"
                onClick={actions.reciter}
                aria-label={`${au.changeReciter}: ${reciterName}`}
                title={reciterName}
                className="flex min-h-7 min-w-0 items-center gap-1.5 text-start text-[13px] text-[var(--qpa-text-2)] hover:text-[var(--qpa-gold-hi)]"
              >
                <Mic2 className="h-3.5 w-3.5 shrink-0" aria-hidden />
                <span className="truncate">{reciterName}</span>
              </button>
              {reciterStyle ? (
                <span className="hidden shrink-0 rounded-full border border-[var(--qpa-gold-border)] px-2 text-[11px] leading-5 text-[var(--qpa-gold)] lg:inline">
                  {reciterStyle}
                </span>
              ) : null}
            </div>
          </div>

          <div className="flex items-center gap-1">
            <span className="hidden lg:inline-flex">
              <ModeButton player={player} onClick={actions.mode} />
            </span>
            <SkipButton player={player} direction="previous" />
            <PlayButton player={player} className="mx-1 h-[52px] w-[52px]" />
            <SkipButton player={player} direction="next" />
            <span className="hidden lg:inline-flex">
              <RepeatButton player={player} onClick={() => actions.panel('repeat')} />
            </span>
          </div>

          <div className="flex min-w-0 items-center justify-end">
            <button
              type="button"
              onClick={() => actions.panel('speed')}
              aria-haspopup="dialog"
              aria-label={`${au.speed}: ${player.playbackRate}×`}
              className="qpa-icon hidden !w-12 text-sm font-semibold tabular-nums lg:inline-flex"
              data-active={player.playbackRate !== 1}
            >
              <bdi dir="ltr">{player.playbackRate}×</bdi>
            </button>
            <VolumeControl player={player} className="hidden xl:flex" />
            <button
              type="button"
              onClick={() => actions.panel('queue')}
              className="qpa-icon hidden lg:inline-flex"
              aria-haspopup="dialog"
              aria-label={pl.queue}
            >
              <ListMusic className="h-5 w-5" strokeWidth={1.75} aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => actions.panel('more')}
              className="qpa-icon"
              aria-haspopup="dialog"
              aria-label={pl.more}
            >
              <MoreHorizontal className="h-5 w-5" strokeWidth={1.75} aria-hidden />
            </button>
            <button type="button" onClick={actions.expand} className="qpa-icon" aria-label={pl.expand}>
              <ChevronUp className="h-5 w-5" strokeWidth={1.75} aria-hidden />
            </button>
            <button type="button" onClick={actions.close} className="qpa-icon hidden xl:inline-flex" aria-label={au.close}>
              <X className="h-5 w-5" strokeWidth={1.75} aria-hidden />
            </button>
          </div>
        </div>
        {playbackNotice ? (
          <p role="status" className="truncate text-xs font-medium text-[var(--qpa-gold-hi)]">
            {playbackNotice}
          </p>
        ) : null}
        <PlaybackProgress player={player} />
      </div>
    </div>
  );
}

function ActivePlayer() {
  const player = usePlayer();
  const rootRef = useRef<HTMLElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [panel, setPanel] = useState<PanelName | null>(null);
  const [reciterTab, setReciterTab] = useState<'reciters' | 'translations'>('reciters');
  const { reciter } = player;
  const { setReciterOpen } = reciter;
  // The sheets are opened by state, not by a Radix trigger, so each one
  // remembers what had focus and hands it back when it closes.
  const openers = useRef<Record<'expanded' | 'panel' | 'reciter', HTMLElement | null>>({
    expanded: null,
    panel: null,
    reciter: null,
  });
  const returnFocus = (sheet: 'expanded' | 'panel' | 'reciter') => (event: Event) => {
    event.preventDefault();
    const el = openers.current[sheet];
    if (el?.isConnected) el.focus({ preventScroll: true });
  };
  const focused = () => document.activeElement as HTMLElement | null;

  const openReciters = (tab: 'reciters' | 'translations') => {
    // Opened from the More panel: return to whatever opened that panel.
    openers.current.reciter = panel ? openers.current.panel : focused();
    setPanel(null);
    setReciterTab(tab);
    setReciterOpen(true);
  };
  const close = () => {
    setPanel(null);
    setExpanded(false);
    player.reset();
  };
  const actions: Actions = {
    expand: () => {
      openers.current.expanded = focused();
      setExpanded(true);
    },
    panel: (name) => {
      openers.current.panel = focused();
      setPanel(name);
    },
    reciter: () => openReciters('reciters'),
    mode: () => openReciters('translations'),
    close,
  };

  // Publish the player's footprint so page content and floating buttons clear it.
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const root = document.documentElement;
    const publish = () => {
      const rect = el.getBoundingClientRect();
      root.style.setProperty(AUDIO_BAR_HEIGHT_VAR, `${Math.max(0, window.innerHeight - rect.top)}px`);
    };
    publish();
    const ro = new ResizeObserver(publish);
    ro.observe(el);
    // The bottom navigation sets its height on <html> after it mounts.
    const mo = new MutationObserver(() => window.requestAnimationFrame(publish));
    mo.observe(document.body, { childList: true });
    window.addEventListener('resize', publish);
    return () => {
      ro.disconnect();
      mo.disconnect();
      window.removeEventListener('resize', publish);
      root.style.setProperty(AUDIO_BAR_HEIGHT_VAR, '0px');
    };
  }, []);

  return (
    <>
      {/* Room at the end of the page so the last lines are never under the player. */}
      <div aria-hidden style={{ height: `var(${AUDIO_BAR_HEIGHT_VAR}, 0px)` }} />
      <section
        ref={rootRef}
        aria-label={player.au.player}
        className={cn(
          journeyFontVars,
          'qp-audio fixed inset-x-0 bottom-[var(--qp-bottom-nav,0px)] z-[60]',
          'md:bottom-[calc(var(--qp-bottom-nav,0px)+1rem)]',
        )}
      >
        <MobileMiniPlayer player={player} actions={actions} />
        <DesktopAudioBar player={player} actions={actions} />
      </section>

      <NowPlaying
        open={expanded}
        onOpenChange={setExpanded}
        player={player}
        onPanel={actions.panel}
        onReciter={actions.reciter}
        onMode={actions.mode}
        onCloseAutoFocus={returnFocus('expanded')}
      />
      <PlayerPanel
        panel={panel}
        onPanel={setPanel}
        player={player}
        onReciter={actions.reciter}
        onClosePlayer={close}
        onCloseAutoFocus={returnFocus('panel')}
      />
      <ReciterSheet
        open={reciter.reciterOpen}
        onOpenChange={setReciterOpen}
        initialTab={reciterTab}
        contentClassName={cn(journeyFontVars, 'qp-audio z-[73] bg-[var(--qpa-bg)] text-[var(--qpa-text)]')}
        overlayClassName="z-[72] backdrop-blur-none"
        onCloseAutoFocus={returnFocus('reciter')}
        selectedSlug={reciter.activeReciter}
        onSelect={(slug) => {
          void reciter.changeReciter(slug);
        }}
        selectedTranslationSlug={reciter.translationReciterSlug}
        onSelectTranslation={(slug) => {
          void reciter.changeTranslationReciter(slug);
        }}
      />
    </>
  );
}

/**
 * The site-wide player (mounted from DeferredWidgets). Presentation only: the
 * single <audio> element and queue live in AudioPlayerProvider / audioStore.
 */
export function GlobalAudioPlayer() {
  const active = useAudioStore((s) => s.playlist.length > 0);
  return active ? <ActivePlayer /> : null;
}
