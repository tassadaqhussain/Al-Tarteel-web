'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  ListMusic,
  MessageCircle,
  Mic2,
  Pause,
  Play,
  Repeat,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useAudioStore } from '@/stores/audioStore';
import { useAskAiStore } from '@/stores/askAiStore';
import { useReciterPicker } from '@/hooks/useReciterPicker';
import { ReciterSheet } from '@/components/reader/ReciterSheet';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { useUi } from '@/components/i18n/LocaleProvider';
import { getSurahMeta } from '@/lib/surah-meta';
import { fmt } from '@/lib/i18n/format';
import { cn } from '@/lib/utils';
import { SurahMedallion } from './SurahMedallion';

const AUDIO_BAR_HEIGHT_VAR = '--audio-bar-height';
const VOLUME_KEY = 'qp-player-volume';
const RATES = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];

function formatTime(s: number) {
  if (!Number.isFinite(s) || s < 0) return '0:00';
  return `${Math.floor(s / 60)}:${Math.floor(s % 60).toString().padStart(2, '0')}`;
}

function audioEl(): HTMLAudioElement | null {
  return typeof document === 'undefined' ? null : document.querySelector('audio');
}

/**
 * The site-wide player (mounted from DeferredWidgets, driven by `useAudioStore`, one
 * <audio> element for the whole app so only one stream ever plays).
 * Desktop: floating, centred card at the bottom. Mobile: compact mini-player that
 * sits above the bottom navigation and expands to a full-screen "now playing" sheet.
 */
export function PersistentAudioPlayer() {
  const ui = useUi();
  const au = ui.audio;
  const pl = ui.journey.player;
  const {
    playlist,
    currentIndex,
    isPlaying,
    currentTime,
    duration,
    playbackRate,
    continuous,
    playbackNotice,
    getCurrentAyah,
    setPlaying,
    setPlaybackRate,
    setContinuous,
    setCurrentIndex,
    next,
    prev,
    reset,
  } = useAudioStore();

  const current = getCurrentAyah();
  const hasPlaylist = playlist.length > 0;
  const rootRef = useRef<HTMLElement | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [queueOpen, setQueueOpen] = useState(false);
  const [volume, setVolume] = useState(1);
  const {
    reciterOpen,
    setReciterOpen,
    activeReciter,
    activeReciterName,
    translationReciterSlug,
    changeReciter,
    changeTranslationReciter,
  } = useReciterPicker();

  // Restore the saved volume onto the shared <audio> element.
  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem(VOLUME_KEY));
      if (Number.isFinite(saved) && localStorage.getItem(VOLUME_KEY) !== null) {
        const v = Math.min(1, Math.max(0, saved));
        setVolume(v);
        const el = audioEl();
        if (el) el.volume = v;
      }
    } catch {
      /* storage unavailable */
    }
  }, [hasPlaylist]);

  const changeVolume = (v: number) => {
    setVolume(v);
    const el = audioEl();
    if (el) el.volume = v;
    try {
      localStorage.setItem(VOLUME_KEY, String(v));
    } catch {
      /* ignore */
    }
  };

  // Publish the player's footprint so floating UI (Ask AI, back-to-top) docks above it.
  useEffect(() => {
    if (!hasPlaylist) {
      document.documentElement.style.setProperty(AUDIO_BAR_HEIGHT_VAR, '0px');
      return;
    }
    const el = rootRef.current;
    if (!el) return;
    const publish = () => {
      const rect = el.getBoundingClientRect();
      document.documentElement.style.setProperty(
        AUDIO_BAR_HEIGHT_VAR,
        `${Math.max(0, window.innerHeight - rect.top)}px`,
      );
    };
    publish();
    const ro = new ResizeObserver(publish);
    ro.observe(el);
    window.addEventListener('resize', publish);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', publish);
    };
  }, [hasPlaylist]);

  useEffect(
    () => () => {
      document.documentElement.style.setProperty(AUDIO_BAR_HEIGHT_VAR, '0px');
    },
    [],
  );

  const seek = useCallback(
    (pct: number) => {
      const el = audioEl();
      if (el && duration > 0) el.currentTime = (pct / 100) * duration;
    },
    [duration],
  );

  const openAskAi = useAskAiStore((s) => s.openWithPrompt);
  const surahName = current ? getSurahMeta(current.surahNumber).nameSimple : '';
  const openVerseAi = () => {
    if (!current) {
      useAskAiStore.getState().setOpen(true);
      return;
    }
    openAskAi(fmt(au.explainPrompt, { name: surahName, ref: `${current.surahNumber}:${current.ayahNumber}` }), {
      autoAsk: false,
    });
  };

  if (!hasPlaylist) return null;

  const progress = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  const ayahLabel = current
    ? current.trackKind === 'bismillah'
      ? au.bismillah
      : fmt(pl.ayahN, { n: current.ayahNumber })
    : '';
  const title = current ? `${surahName} · ${ayahLabel}` : '—';
  const reciterName = activeReciterName || au.reciter;

  const iconBtn =
    'flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink-2 transition hover:bg-surface-3 hover:text-ink disabled:opacity-30 md:h-10 md:w-10';
  const playBtn = (size: string) => (
    <button
      type="button"
      onClick={() => setPlaying(!isPlaying)}
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-contrast)] transition hover:opacity-90',
        size,
      )}
      aria-label={isPlaying ? au.pause : au.play}
    >
      {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 translate-x-px rtl:-translate-x-px" />}
    </button>
  );
  const seekBar = (
    <input
      type="range"
      min={0}
      max={100}
      step={0.1}
      value={progress}
      onChange={(e) => seek(Number(e.target.value))}
      aria-label={au.seek}
      aria-valuetext={`${formatTime(currentTime)} / ${formatTime(duration)}`}
      className="h-1.5 w-full cursor-pointer accent-[rgb(var(--c-gold))]"
    />
  );
  const volumeCtl = (
    <div className="hidden items-center gap-1 lg:flex">
      <button
        type="button"
        onClick={() => changeVolume(volume === 0 ? 1 : 0)}
        className={iconBtn}
        aria-label={pl.volume}
        aria-pressed={volume === 0}
      >
        {volume === 0 ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
      </button>
      <input
        type="range"
        min={0}
        max={1}
        step={0.05}
        value={volume}
        onChange={(e) => changeVolume(Number(e.target.value))}
        aria-label={pl.volume}
        className="h-1 w-20 cursor-pointer accent-[rgb(var(--c-gold))]"
      />
    </div>
  );
  const repeatBtn = (
    <button
      type="button"
      onClick={() => setContinuous(!continuous)}
      className={cn(iconBtn, continuous && 'bg-[var(--accent)]/12 text-[var(--accent)]')}
      aria-pressed={continuous}
      aria-label={continuous ? au.disableLoop : au.enableLoop}
    >
      <Repeat className="h-4 w-4" />
    </button>
  );
  const queueBtn = (
    <button
      type="button"
      onClick={() => setQueueOpen((v) => !v)}
      className={cn(iconBtn, queueOpen && 'bg-[var(--accent)]/12 text-[var(--accent)]')}
      aria-expanded={queueOpen}
      aria-label={pl.queue}
    >
      <ListMusic className="h-4 w-4" />
    </button>
  );

  const queuePanel = queueOpen ? (
    <div
      role="region"
      aria-label={pl.queue}
      className="absolute bottom-full end-0 mb-2 max-h-72 w-72 overflow-auto rounded-xl border border-line bg-surface-raised p-2 shadow-md"
    >
      <p className="qp-eyebrow px-2 pb-1 pt-1">{pl.upNext}</p>
      <ol>
        {playlist.map((item, i) => (
          <li key={`${item.ayahId}-${i}-${item.trackKind ?? 'a'}`}>
            <button
              type="button"
              onClick={() => {
                setCurrentIndex(i);
                setPlaying(true);
              }}
              aria-current={i === currentIndex ? 'true' : undefined}
              className={cn(
                'flex min-h-10 w-full items-center justify-between gap-2 rounded-lg px-2 text-start text-sm transition hover:bg-surface-2',
                i === currentIndex ? 'font-semibold text-[var(--accent)]' : 'text-ink-2',
              )}
            >
              <span>
                {item.trackKind === 'bismillah' ? au.bismillah : fmt(pl.ayahN, { n: item.ayahNumber })}
                {item.trackKind === 'translation' ? ` · ${au.translationPrefix}`.trim() : ''}
              </span>
              <span className="text-xs text-ink-muted">{getSurahMeta(item.surahNumber).nameSimple}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  ) : null;

  return (
    <>
      <footer
        ref={rootRef}
        role="region"
        aria-label={au.player}
        className={cn(
          'qp-journey fixed inset-x-0 z-[60] border-t border-line bg-surface-raised text-ink',
          'bottom-[var(--qp-bottom-nav,0px)] pb-[var(--qp-player-safe,env(safe-area-inset-bottom,0px))]',
          'md:inset-x-auto md:bottom-4 md:start-1/2 md:w-[min(980px,calc(100vw-2rem))] md:-translate-x-1/2 md:rounded-xl md:border md:border-[rgb(var(--c-gold))]/50 md:pb-0 md:shadow-md rtl:md:translate-x-1/2',
        )}
      >
        {/* Mobile: thin progress line on top of the mini-player */}
        <div className="h-0.5 w-full bg-line md:hidden" aria-hidden>
          <div className="qp-gold-bar h-full" style={{ width: `${progress}%` }} />
        </div>

        {/* Mobile mini-player */}
        <div className="flex items-center gap-2 px-3 py-2 md:hidden">
          <button
            type="button"
            onClick={() => setExpanded(true)}
            className="flex min-w-0 flex-1 items-center gap-3 text-start"
            aria-label={pl.expand}
          >
            <SurahMedallion number={current?.surahNumber ?? 1} size={40} />
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold text-ink">{title}</span>
              <span className="block truncate text-xs text-ink-muted">{reciterName}</span>
            </span>
          </button>
          {playBtn('h-11 w-11')}
          <button type="button" onClick={next} className={iconBtn} aria-label={au.next}>
            <SkipForward className="h-4 w-4 rtl:rotate-180" />
          </button>
          <button type="button" onClick={() => setExpanded(true)} className={iconBtn} aria-label={pl.expand}>
            <ChevronUp className="h-4 w-4" />
          </button>
        </div>

        {/* Desktop floating player */}
        <div className="relative hidden items-center gap-4 px-4 py-3 md:flex">
          <div className="flex w-56 shrink-0 items-center gap-3 lg:w-64">
            <SurahMedallion number={current?.surahNumber ?? 1} size={48} />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-ink">{title}</p>
              <button
                type="button"
                onClick={() => setReciterOpen(true)}
                className="flex max-w-full items-center gap-1 truncate text-xs text-ink-muted hover:text-[var(--accent)]"
                aria-label={au.changeReciter}
              >
                <Mic2 className="h-3 w-3 shrink-0" />
                <span className="truncate">{reciterName}</span>
              </button>
              {playbackNotice && (
                <p className="truncate text-xs font-medium text-warning" role="status">
                  {playbackNotice}
                </p>
              )}
            </div>
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-center gap-1">
              {repeatBtn}
              <button type="button" onClick={prev} disabled={currentIndex <= 0} className={iconBtn} aria-label={au.previous}>
                <SkipBack className="h-4 w-4 rtl:rotate-180" />
              </button>
              {playBtn('h-11 w-11')}
              <button type="button" onClick={next} className={iconBtn} aria-label={au.next}>
                <SkipForward className="h-4 w-4 rtl:rotate-180" />
              </button>
              <select
                value={playbackRate}
                onChange={(e) => setPlaybackRate(Number(e.target.value))}
                className="h-9 rounded-lg border border-line-strong bg-surface px-1.5 text-xs font-medium text-ink"
                aria-label={au.speed}
              >
                {RATES.map((r) => (
                  <option key={r} value={r}>
                    {r}×
                  </option>
                ))}
              </select>
            </div>
            <div className="mt-1 flex items-center gap-3 text-xs tabular-nums text-ink-muted">
              <span className="w-10 text-end">{formatTime(currentTime)}</span>
              {seekBar}
              <span className="w-10">{formatTime(duration)}</span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-0.5">
            {volumeCtl}
            {queueBtn}
            <button type="button" onClick={openVerseAi} className={iconBtn} aria-label={au.askAiAria}>
              <MessageCircle className="h-4 w-4" />
            </button>
            <button type="button" onClick={() => setExpanded(true)} className={iconBtn} aria-label={pl.expand}>
              <ChevronUp className="h-4 w-4" />
            </button>
            <button type="button" onClick={reset} className={iconBtn} aria-label={au.close}>
              <X className="h-4 w-4" />
            </button>
          </div>
          {queuePanel}
        </div>
      </footer>

      {/* Expanded "now playing" view (full-screen on mobile, large sheet on desktop) */}
      <Sheet open={expanded} onOpenChange={setExpanded}>
        <SheetContent
          side="bottom"
          showClose={false}
          className="qp-journey flex h-dvh max-h-dvh w-full flex-col overflow-y-auto rounded-none border-0 bg-surface p-0 text-ink md:mx-auto md:h-auto md:max-h-[90dvh] md:max-w-xl md:rounded-t-2xl md:border"
        >
          <div className="flex items-center justify-between px-4 pt-[max(1rem,env(safe-area-inset-top))]">
            <SheetTitle className="text-sm font-semibold text-ink-muted">{pl.nowPlaying}</SheetTitle>
            <button
              type="button"
              onClick={() => setExpanded(false)}
              className="flex h-11 w-11 items-center justify-center rounded-full text-ink-2 hover:bg-surface-3"
              aria-label={pl.minimize}
            >
              <ChevronDown className="h-5 w-5" />
            </button>
          </div>
          <div className="flex flex-1 flex-col items-center justify-center gap-6 px-6 py-6">
            <SurahMedallion number={current?.surahNumber ?? 1} size={168} />
            <div className="text-center">
              <p className="font-serif text-2xl font-bold text-ink">{title}</p>
              <button
                type="button"
                onClick={() => setReciterOpen(true)}
                className="mt-1 inline-flex min-h-11 items-center gap-1.5 text-sm text-ink-muted hover:text-[var(--accent)]"
              >
                <Mic2 className="h-4 w-4" />
                {reciterName}
              </button>
            </div>
            <div className="w-full max-w-sm">
              {seekBar}
              <div className="mt-1 flex justify-between text-xs tabular-nums text-ink-muted">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(duration)}</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {repeatBtn}
              <button type="button" onClick={prev} disabled={currentIndex <= 0} className={iconBtn} aria-label={au.previous}>
                <SkipBack className="h-5 w-5 rtl:rotate-180" />
              </button>
              {playBtn('h-14 w-14')}
              <button type="button" onClick={next} className={iconBtn} aria-label={au.next}>
                <SkipForward className="h-5 w-5 rtl:rotate-180" />
              </button>
              <button type="button" onClick={openVerseAi} className={iconBtn} aria-label={au.askAiAria}>
                <MessageCircle className="h-4 w-4" />
              </button>
            </div>
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 text-xs text-ink-muted">
                {au.speed}
                <select
                  value={playbackRate}
                  onChange={(e) => setPlaybackRate(Number(e.target.value))}
                  className="h-10 rounded-lg border border-line-strong bg-surface px-2 text-sm text-ink"
                >
                  {RATES.map((r) => (
                    <option key={r} value={r}>
                      {r}×
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                onClick={() => {
                  setExpanded(false);
                  reset();
                }}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-line-strong px-3 text-xs font-semibold text-ink-2 hover:bg-surface-2"
              >
                <X className="h-3.5 w-3.5" />
                {au.close}
              </button>
            </div>
            <ol className="w-full max-w-sm">
              {playlist.slice(Math.max(0, currentIndex), currentIndex + 6).map((item, k) => {
                const i = Math.max(0, currentIndex) + k;
                return (
                  <li key={`${item.ayahId}-${i}`}>
                    <button
                      type="button"
                      onClick={() => {
                        setCurrentIndex(i);
                        setPlaying(true);
                      }}
                      className={cn(
                        'flex min-h-11 w-full items-center justify-between rounded-lg px-3 text-sm hover:bg-surface-2',
                        i === currentIndex ? 'font-semibold text-[var(--accent)]' : 'text-ink-2',
                      )}
                    >
                      <span>{item.trackKind === 'bismillah' ? au.bismillah : fmt(pl.ayahN, { n: item.ayahNumber })}</span>
                      {i === currentIndex ? <span className="text-xs">{pl.nowPlaying}</span> : null}
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        </SheetContent>
      </Sheet>

      <ReciterSheet
        open={reciterOpen}
        onOpenChange={setReciterOpen}
        selectedSlug={activeReciter}
        onSelect={(slug) => {
          void changeReciter(slug);
        }}
        selectedTranslationSlug={translationReciterSlug}
        onSelectTranslation={(slug) => {
          void changeTranslationReciter(slug);
        }}
      />
    </>
  );
}
