'use client';

import { Languages, Loader2, Pause, Play, Repeat, Repeat1, SkipBack, SkipForward, Volume2, VolumeX } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatTime, type Player } from './usePlayer';

export function PlayButton({ player, className }: { player: Player; className?: string }) {
  const { au, ui, isPlaying, isBuffering, setPlaying } = player;
  const loading = isPlaying && isBuffering;
  return (
    <button
      type="button"
      onClick={() => setPlaying(!isPlaying)}
      className={cn('qpa-play', className)}
      aria-label={isPlaying ? au.pause : au.play}
      aria-busy={loading || undefined}
    >
      {loading ? (
        <>
          <Loader2 className="h-1/2 w-1/2 animate-spin motion-reduce:animate-none" aria-hidden />
          <span className="sr-only">{ui.common.loading}</span>
        </>
      ) : isPlaying ? (
        <Pause className="h-[42%] w-[42%]" fill="currentColor" strokeWidth={1} aria-hidden />
      ) : (
        <Play className="h-[42%] w-[42%] translate-x-px rtl:-translate-x-px" fill="currentColor" strokeWidth={1} aria-hidden />
      )}
    </button>
  );
}

export function SkipButton({ player, direction }: { player: Player; direction: 'previous' | 'next' }) {
  const { au, currentIndex, prev, next } = player;
  const Icon = direction === 'previous' ? SkipBack : SkipForward;
  return (
    <button
      type="button"
      onClick={direction === 'previous' ? prev : next}
      disabled={direction === 'previous' && currentIndex <= 0}
      className="qpa-icon"
      aria-label={direction === 'previous' ? au.previous : au.next}
    >
      <Icon className="h-5 w-5 rtl:rotate-180" strokeWidth={1.75} aria-hidden />
    </button>
  );
}

/** Arabic only, or Arabic followed by a spoken translation. */
export function ModeButton({ player, onClick }: { player: Player; onClick: () => void }) {
  const { pl, reciter } = player;
  const on = Boolean(reciter.translationReciterSlug);
  const label = `${pl.playbackMode}: ${on ? pl.withTranslation : pl.arabicOnly}`;
  return (
    <button type="button" onClick={onClick} className="qpa-icon" data-active={on} aria-label={label} title={label}>
      <Languages className="h-5 w-5" strokeWidth={1.75} aria-hidden />
    </button>
  );
}

export function RepeatButton({ player, onClick }: { player: Player; onClick: () => void }) {
  const { pl, repeatLoop, continuous } = player;
  const active = Boolean(repeatLoop) || continuous;
  const Icon = repeatLoop?.mode === 'ayah' ? Repeat1 : Repeat;
  return (
    <button
      type="button"
      onClick={onClick}
      className="qpa-icon"
      data-active={active}
      aria-haspopup="dialog"
      aria-label={`${pl.repeatSettings}. ${active ? pl.repeatOn : pl.repeatOff}`}
      title={pl.repeatSettings}
    >
      <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden />
    </button>
  );
}

/** Position within the current ayah's recording (not the whole surah). */
export function PlaybackProgress({ player, stacked }: { player: Player; stacked?: boolean }) {
  const { au, progress, seek } = player;
  const { time, duration, playedPct, bufferedPct } = progress;
  const total = duration ? formatTime(duration) : '–:––';
  const range = (
    <input
      type="range"
      min={0}
      max={duration || 1}
      step={0.1}
      value={duration ? Math.min(time, duration) : 0}
      disabled={!duration}
      onChange={(e) => seek(Number(e.target.value))}
      onKeyDown={(e) => {
        const back = document.documentElement.dir === 'rtl' ? 'ArrowRight' : 'ArrowLeft';
        const forward = back === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft';
        if (e.key !== back && e.key !== forward) return;
        e.preventDefault();
        seek(time + (e.key === forward ? 2 : -2));
      }}
      aria-label={`${au.seek}${player.ayahLabel ? ` (${player.ayahLabel})` : ''}`}
      aria-valuetext={`${formatTime(time)} / ${total}`}
      className="qpa-range"
      style={{ '--played': `${playedPct}%`, '--buffered': `${bufferedPct}%` } as React.CSSProperties}
    />
  );
  const stamp = 'shrink-0 text-xs tabular-nums text-[var(--qpa-text-2)]';
  if (stacked) {
    return (
      <div className="w-full">
        {range}
        <div className="flex justify-between">
          <span className={stamp}>{formatTime(time)}</span>
          <span className={stamp}>{total}</span>
        </div>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-3">
      <span className={cn(stamp, 'min-w-9 text-end')}>{formatTime(time)}</span>
      {range}
      <span className={cn(stamp, 'min-w-9')}>{total}</span>
    </div>
  );
}

export function VolumeControl({ player, className }: { player: Player; className?: string }) {
  const { pl, volume, changeVolume } = player;
  const muted = volume === 0;
  return (
    <div className={cn('items-center gap-1', className)}>
      <button
        type="button"
        onClick={() => changeVolume(muted ? 1 : 0)}
        className="qpa-icon"
        aria-label={pl.volume}
        aria-pressed={muted}
      >
        {muted ? <VolumeX className="h-5 w-5" strokeWidth={1.75} /> : <Volume2 className="h-5 w-5" strokeWidth={1.75} />}
      </button>
      <input
        type="range"
        min={0}
        max={1}
        step={0.05}
        value={volume}
        onChange={(e) => changeVolume(Number(e.target.value))}
        aria-label={pl.volume}
        className="qpa-range w-20 min-w-0"
        style={{ '--played': `${volume * 100}%` } as React.CSSProperties}
      />
    </div>
  );
}
