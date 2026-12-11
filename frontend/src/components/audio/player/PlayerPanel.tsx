'use client';

import { useEffect, useState } from 'react';
import {
  Bookmark,
  Gauge,
  ListMusic,
  Mic2,
  MessageCircle,
  Repeat,
  Share2,
  Volume2,
  X,
} from 'lucide-react';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { REPEAT_COUNTS, REPEAT_DELAYS, REPEAT_FOREVER, type RepeatLoop } from '@/lib/audio/repeat';
import { PLAYBACK_RATES } from '@/stores/audioStore';
import { getSurahMeta } from '@/lib/surah-meta';
import { fmt } from '@/lib/i18n/format';
import { journeyFontVars } from '@/components/journey/fonts';
import { cn } from '@/lib/utils';
import { VolumeControl } from './controls';
import { formatTime, type Player } from './usePlayer';

export type PanelName = 'speed' | 'repeat' | 'queue' | 'more';

const SLEEP_MINUTES = [5, 15, 30, 60];

function Chips<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; label: string }[];
  value: T | null;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-xs font-semibold text-[var(--qpa-text-muted)]">{label}</legend>
      <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={option.value === value}
            onClick={() => onChange(option.value)}
            className="qpa-chip"
          >
            {option.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function SpeedList({ player }: { player: Player }) {
  return (
    <Chips
      label={player.au.speed}
      value={player.playbackRate}
      onChange={player.setPlaybackRate}
      options={PLAYBACK_RATES.map((rate) => ({ value: rate as number, label: `\u2066${rate}×\u2069` }))}
    />
  );
}

type RepeatMode = 'off' | RepeatLoop['mode'];

function RepeatSettings({ player }: { player: Player }) {
  const { pl, repeatLoop, continuous, repeatDelay, surahNumber, ayahNumber, playlist } = player;
  const ayahs = [
    ...new Set(
      playlist.filter((t) => t.surahNumber === surahNumber && t.trackKind !== 'bismillah').map((t) => t.ayahNumber),
    ),
  ].sort((a, b) => a - b);
  const mode: RepeatMode = repeatLoop?.mode ?? (continuous ? 'surah' : 'off');
  const count = repeatLoop?.count ?? REPEAT_FOREVER;
  const range =
    repeatLoop?.mode === 'range'
      ? repeatLoop
      : { surah: surahNumber, from: ayahNumber ?? ayahs[0] ?? 1, to: ayahs[ayahs.length - 1] ?? 1 };

  const apply = (nextMode: RepeatMode, nextCount = count, from = range.from, to = range.to) => {
    player.setContinuous(nextMode === 'surah' && nextCount === REPEAT_FOREVER);
    if (nextMode === 'off' || (nextMode === 'surah' && nextCount === REPEAT_FOREVER)) {
      player.setRepeatLoop(null);
      return;
    }
    if (nextMode === 'range') {
      player.setRepeatLoop({ mode: 'range', surah: surahNumber, from, to, count: nextCount });
      const index = playlist.findIndex((t) => t.ayahNumber === from && t.trackKind !== 'bismillah');
      const here = ayahNumber != null && ayahNumber >= from && ayahNumber <= to;
      if (!here && index >= 0) player.setCurrentIndex(index);
      return;
    }
    player.setRepeatLoop({ mode: nextMode, count: nextCount });
  };

  const select =
    'mt-1 min-h-11 w-full rounded-lg border border-[var(--qpa-divider)] bg-[var(--qpa-surface-dark)] px-3 text-sm text-[var(--qpa-text)]';

  return (
    <div className="space-y-4">
      <Chips<RepeatMode>
        label={pl.repeat}
        value={mode}
        onChange={(value) => apply(value)}
        options={[
          { value: 'off', label: pl.off },
          { value: 'ayah', label: pl.thisAyah },
          // A range needs at least two ayahs in the queue.
          ...(ayahs.length > 1 ? [{ value: 'range' as const, label: pl.ayahRange }] : []),
          { value: 'surah', label: pl.wholeSurah },
        ]}
      />
      {mode === 'range' ? (
        <div className="grid grid-cols-2 gap-3">
          <label className="text-xs font-semibold text-[var(--qpa-text-muted)]">
            {pl.fromAyah}
            <select
              className={select}
              value={range.from}
              onChange={(e) => {
                const from = Number(e.target.value);
                apply('range', count, from, Math.max(from, range.to));
              }}
            >
              {ayahs.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs font-semibold text-[var(--qpa-text-muted)]">
            {pl.toAyah}
            <select
              className={select}
              value={range.to}
              onChange={(e) => {
                const to = Number(e.target.value);
                apply('range', count, Math.min(range.from, to), to);
              }}
            >
              {ayahs.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
        </div>
      ) : null}
      {mode !== 'off' ? (
        <>
          <Chips
            label={pl.repeatCount}
            value={count}
            onChange={(value) => apply(mode, value)}
            options={REPEAT_COUNTS.map((n) => ({
              value: n as number,
              label: n === REPEAT_FOREVER ? pl.forever : `\u2066${n}×\u2069`,
            }))}
          />
          <Chips
            label={pl.delay}
            value={repeatDelay}
            onChange={player.setRepeatDelay}
            options={REPEAT_DELAYS.map((n) => ({
              value: n as number,
              label: n === 0 ? pl.off : fmt(pl.secondsN, { n }),
            }))}
          />
        </>
      ) : null}
    </div>
  );
}

function Queue({ player }: { player: Player }) {
  const { au, pl, playlist, currentIndex, isPlaying, jumpTo, reciterName, progress } = player;
  return (
    <>
      <p className="mb-2 text-xs text-[var(--qpa-text-muted)]">{reciterName}</p>
      <ol>
        {playlist.map((item, i) => {
          const active = i === currentIndex;
          const length = active ? progress.duration : item.duration;
          return (
            <li key={`${item.ayahId}-${i}-${item.trackKind ?? 'a'}`}>
              <button
                type="button"
                ref={active ? (el) => el?.scrollIntoView({ block: 'nearest' }) : undefined}
                onClick={() => jumpTo(i)}
                aria-current={active ? 'true' : undefined}
                className={cn(
                  'flex min-h-12 w-full items-center gap-3 border-s-2 px-3 py-1.5 text-start text-sm transition-colors hover:bg-[var(--qpa-surface-raised)]',
                  active
                    ? 'border-[var(--qpa-gold)] bg-[var(--qpa-surface-raised)] font-semibold text-[var(--qpa-gold)]'
                    : 'border-transparent text-[var(--qpa-text-2)]',
                )}
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate">
                    {item.trackKind === 'translation' ? au.translationPrefix : ''}
                    {item.trackKind === 'bismillah' ? au.bismillah : fmt(pl.ayahN, { n: item.ayahNumber })}
                  </span>
                  <span className="block truncate text-xs font-normal text-[var(--qpa-text-muted)]">
                    {getSurahMeta(item.surahNumber).nameSimple}
                  </span>
                </span>
                {active ? (
                  <span className="flex items-center gap-1 text-xs">
                    {isPlaying ? <Volume2 className="h-4 w-4" aria-hidden /> : null}
                    {pl.nowPlaying}
                  </span>
                ) : null}
                {length ? <span className="text-xs tabular-nums text-[var(--qpa-text-muted)]">{formatTime(length)}</span> : null}
              </button>
            </li>
          );
        })}
      </ol>
    </>
  );
}

function Row({
  icon: Icon,
  label,
  detail,
  onClick,
  disabled,
  active,
}: {
  icon: typeof Gauge;
  label: string;
  detail?: string;
  onClick: () => void;
  disabled?: boolean;
  active?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex min-h-12 w-full items-center gap-3 rounded-lg px-2 text-start text-sm transition-colors hover:bg-[var(--qpa-surface-raised)] disabled:opacity-40"
    >
      <Icon
        className={cn('h-5 w-5 shrink-0', active ? 'text-[var(--qpa-gold)]' : 'text-[var(--qpa-text-2)]')}
        strokeWidth={1.75}
        fill={active ? 'currentColor' : 'none'}
        aria-hidden
      />
      <span className="min-w-0 flex-1">{label}</span>
      {detail ? <span className="max-w-[45%] truncate text-xs text-[var(--qpa-text-muted)]">{detail}</span> : null}
    </button>
  );
}

/** Secondary actions. Controls the bar hides at narrow widths are all here. */
function More({
  player,
  open,
  onReciter,
  onClosePlayer,
}: {
  player: Player;
  open: (panel: PanelName | null) => void;
  onReciter: () => void;
  onClosePlayer: () => void;
}) {
  const { au, pl, ui, sleepAt, setSleepAt, bookmark, ayahNumber } = player;
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 15000);
    return () => window.clearInterval(timer);
  }, []);
  const minutesLeft = sleepAt ? Math.max(1, Math.ceil((sleepAt - now) / 60000)) : 0;

  return (
    <div className="space-y-3">
      <div>
        <Row icon={Mic2} label={au.changeReciter} detail={player.reciterName} onClick={onReciter} />
        <Row icon={Gauge} label={au.speed} detail={`\u2066${player.playbackRate}×\u2069`} onClick={() => open('speed')} />
        <Row icon={Repeat} label={pl.repeatSettings} onClick={() => open('repeat')} />
        <Row icon={ListMusic} label={pl.queue} onClick={() => open('queue')} />
        <Row
          icon={Bookmark}
          label={bookmark ? pl.bookmarked : pl.bookmark}
          active={Boolean(bookmark)}
          disabled={ayahNumber == null}
          onClick={player.toggleBookmark}
        />
        <Row icon={Share2} label={pl.share} onClick={() => void player.share()} />
        <Row
          icon={MessageCircle}
          label={au.askAiAria}
          onClick={() => {
            open(null);
            player.askAi();
          }}
        />
      </div>
      <VolumeControl player={player} className="flex xl:hidden [&>input]:w-full" />
      <Chips
        label={minutesLeft ? `${pl.sleepTimer} · ${fmt(ui.common.minutes, { n: minutesLeft })}` : pl.sleepTimer}
        value={sleepAt ? null : 0}
        onChange={(minutes) => {
          setNow(Date.now());
          setSleepAt(minutes ? Date.now() + minutes * 60000 : null);
        }}
        options={[
          { value: 0, label: pl.off },
          ...SLEEP_MINUTES.map((n) => ({ value: n, label: fmt(ui.common.minutes, { n }) })),
        ]}
      />
      <Row icon={X} label={au.close} onClick={onClosePlayer} />
    </div>
  );
}

/** Bottom sheet on phones; compact card above the bar from tablet up. */
export function PlayerPanel({
  panel,
  onPanel,
  player,
  onReciter,
  onClosePlayer,
  onCloseAutoFocus,
}: {
  panel: PanelName | null;
  onPanel: (panel: PanelName | null) => void;
  player: Player;
  onReciter: () => void;
  onClosePlayer: () => void;
  onCloseAutoFocus: (event: Event) => void;
}) {
  const { au, pl, message } = player;
  const titles: Record<PanelName, string> = {
    speed: au.speed,
    repeat: pl.repeatSettings,
    queue: pl.queue,
    more: pl.more,
  };
  // Keep the last panel's content while it animates away.
  const [shown, setShown] = useState<PanelName>('more');
  useEffect(() => {
    if (panel) setShown(panel);
  }, [panel]);
  const name = panel ?? shown;

  return (
    <Sheet open={panel !== null} onOpenChange={(open) => !open && onPanel(null)}>
      <SheetContent
        side="bottom"
        showClose={false}
        onCloseAutoFocus={onCloseAutoFocus}
        aria-describedby={undefined}
        overlayClassName="z-[72] backdrop-blur-none md:bg-black/20"
        className={cn(
          journeyFontVars,
          'qp-audio qpa-motion z-[73] flex max-h-[82dvh] flex-col rounded-t-[20px] border border-[var(--qpa-border)] bg-[var(--qpa-bg)] text-[var(--qpa-text)]',
          'md:inset-x-auto md:bottom-[calc(var(--audio-bar-height,0px)+8px)] md:end-6 md:max-h-[min(70dvh,34rem)] md:w-[23rem] md:rounded-[20px]',
        )}
      >
        <div className="flex shrink-0 items-center justify-between border-b border-[var(--qpa-divider)] py-1.5 pe-2 ps-4">
          <SheetTitle className="font-serif text-base text-[var(--qpa-text)]">{titles[name]}</SheetTitle>
          <button type="button" onClick={() => onPanel(null)} className="qpa-icon" aria-label={player.ui.common.close}>
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>
        <div className="overflow-y-auto overscroll-contain px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
          {name === 'speed' ? <SpeedList player={player} /> : null}
          {name === 'repeat' ? <RepeatSettings player={player} /> : null}
          {name === 'queue' ? <Queue player={player} /> : null}
          {name === 'more' ? (
            <More player={player} open={onPanel} onReciter={onReciter} onClosePlayer={onClosePlayer} />
          ) : null}
          <p role="status" className="pt-1 text-center text-xs text-[var(--qpa-gold)]">
            {message}
          </p>
        </div>
      </SheetContent>
    </Sheet>
  );
}
