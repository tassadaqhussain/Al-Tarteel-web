'use client';

import { useRef } from 'react';
import { Bookmark, ChevronDown, Gauge, ListMusic, Mic2, MoreVertical, Repeat } from 'lucide-react';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { journeyFontVars } from '@/components/journey/fonts';
import { cn } from '@/lib/utils';
import { CornerOrnaments, OrnamentalSurahArtwork } from './artwork';
import { ModeButton, PlaybackProgress, PlayButton, RepeatButton, SkipButton } from './controls';
import type { PanelName } from './PlayerPanel';
import type { Player } from './usePlayer';

const SWIPE_CLOSE_PX = 80;

/** Full-screen listening view on phones; a centred card on larger screens. */
export function NowPlaying({
  open,
  onOpenChange,
  player,
  onPanel,
  onReciter,
  onMode,
  onCloseAutoFocus,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  player: Player;
  onPanel: (panel: PanelName) => void;
  onReciter: () => void;
  onMode: () => void;
  onCloseAutoFocus: (event: Event) => void;
}) {
  const { au, pl, surah, surahNumber, ayahLabel, reciterName, reciterStyle, playbackNotice, bookmark } = player;
  const scrollRef = useRef<HTMLDivElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);

  const tools = [
    { name: au.speed, label: `\u2066${player.playbackRate}×\u2069`, icon: Gauge, active: player.playbackRate !== 1, onClick: () => onPanel('speed') },
    { name: pl.repeat, label: pl.repeat, icon: Repeat, active: Boolean(player.repeatLoop) || player.continuous, onClick: () => onPanel('repeat') },
    { name: pl.queue, label: pl.queue, icon: ListMusic, active: false, onClick: () => onPanel('queue') },
    {
      name: bookmark ? pl.bookmarked : pl.bookmark,
      label: bookmark ? pl.bookmarked : pl.bookmark,
      icon: Bookmark,
      active: Boolean(bookmark),
      onClick: player.toggleBookmark,
      disabled: player.ayahNumber == null,
    },
    { name: pl.more, label: pl.moreShort, icon: MoreVertical, active: false, onClick: () => onPanel('more') },
  ];

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        showClose={false}
        onCloseAutoFocus={onCloseAutoFocus}
        aria-describedby={undefined}
        overlayClassName="backdrop-blur-none"
        className={cn(
          journeyFontVars,
          'qp-audio qpa-motion flex h-dvh max-h-dvh w-full flex-col overflow-hidden border-0 bg-[var(--qpa-bg)] text-[var(--qpa-text)]',
          'md:inset-x-0 md:bottom-6 md:mx-auto md:h-[min(52rem,calc(100dvh-3rem))] md:max-w-md md:rounded-[24px] md:border md:border-[var(--qpa-border)]',
        )}
      >
        <CornerOrnaments
          corners={['top-start', 'top-end', 'bottom-start', 'bottom-end']}
          className="h-36 w-36"
        />
        <div
          ref={scrollRef}
          onTouchStart={(e) => {
            // Sliders drag too; only a swipe that starts elsewhere may collapse.
            const target = e.target as HTMLElement;
            const t = e.touches[0];
            touch.current =
              target.tagName === 'INPUT' || (scrollRef.current?.scrollTop ?? 0) > 0
                ? null
                : { x: t.clientX, y: t.clientY };
          }}
          onTouchEnd={(e) => {
            const start = touch.current;
            if (!start) return;
            const t = e.changedTouches[0];
            const dy = t.clientY - start.y;
            if (dy > SWIPE_CLOSE_PX && dy > Math.abs(t.clientX - start.x) * 1.5) onOpenChange(false);
          }}
          className="relative flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-6 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-[max(0.5rem,env(safe-area-inset-top))]"
        >
          <div className="-mx-3 flex shrink-0 items-center justify-between">
            <button type="button" onClick={() => onOpenChange(false)} className="qpa-icon" aria-label={pl.minimize}>
              <ChevronDown className="h-6 w-6" aria-hidden />
            </button>
            <SheetTitle className="font-serif text-base text-[var(--qpa-text)]">{pl.nowPlaying}</SheetTitle>
            <button type="button" onClick={() => onPanel('more')} className="qpa-icon" aria-label={pl.more}>
              <MoreVertical className="h-5 w-5" aria-hidden />
            </button>
          </div>

          <div className="flex flex-1 flex-col items-center justify-evenly gap-4 py-3">
            <OrnamentalSurahArtwork number={surahNumber} className="w-[clamp(180px,min(64vw,31dvh),250px)]" />

            <div className="w-full text-center">
              <h2 className="font-serif truncate text-2xl text-[var(--qpa-text)]">{surah.nameSimple}</h2>
              <button
                type="button"
                onClick={onReciter}
                aria-label={`${au.changeReciter}: ${reciterName}`}
                className="inline-flex min-h-11 max-w-full items-center gap-2 text-sm text-[var(--qpa-text-2)]"
              >
                <Mic2 className="h-4 w-4 shrink-0" aria-hidden />
                <span className="truncate">{reciterName}</span>
              </button>
              <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
                {reciterStyle ? (
                  <span className="rounded-full border border-[var(--qpa-gold-border)] px-3 py-0.5 text-[var(--qpa-gold)]">
                    {reciterStyle}
                  </span>
                ) : null}
                <span className="text-[var(--qpa-text-muted)]">{ayahLabel}</span>
              </div>
              {playbackNotice ? (
                <p role="status" className="mt-2 text-xs font-medium text-[var(--qpa-gold-hi)]">
                  {playbackNotice}
                </p>
              ) : null}
            </div>

            <PlaybackProgress player={player} stacked />

            <div className="flex w-full max-w-xs items-center justify-between">
              <ModeButton player={player} onClick={onMode} />
              <SkipButton player={player} direction="previous" />
              <PlayButton player={player} className="h-[68px] w-[68px]" />
              <SkipButton player={player} direction="next" />
              <RepeatButton player={player} onClick={() => onPanel('repeat')} />
            </div>
          </div>

          <div className="grid shrink-0 grid-cols-5 border-t border-[var(--qpa-divider)] pt-1">
            {tools.map((tool) => (
              <button
                key={tool.name}
                type="button"
                onClick={tool.onClick}
                disabled={tool.disabled}
                aria-label={tool.name}
                className={cn(
                  'flex min-h-14 min-w-0 flex-col items-center justify-center gap-1 rounded-lg text-[11px] disabled:opacity-40',
                  tool.active ? 'text-[var(--qpa-gold)]' : 'text-[var(--qpa-text-2)]',
                )}
              >
                <tool.icon
                  className="h-5 w-5"
                  strokeWidth={1.75}
                  fill={tool.icon === Bookmark && tool.active ? 'currentColor' : 'none'}
                  aria-hidden
                />
                <span className="qpa-tool-label line-clamp-2 max-w-full break-words px-0.5 text-center leading-tight" dir="auto">{tool.label}</span>
              </button>
            ))}
          </div>
          <p role="status" className="sr-only">
            {player.message}
          </p>
        </div>
      </SheetContent>
    </Sheet>
  );
}
