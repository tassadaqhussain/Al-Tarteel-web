'use client';

import { Pause, Play, SkipBack, SkipForward, X } from 'lucide-react';
import { useUi } from '@/components/i18n/LocaleProvider';
import { useMounted } from '@/components/journey/useJourney';
import { cn } from '@/lib/utils';
import { useAudioStore } from '@/stores/audioStore';
import { useCollection } from './CollectionProvider';
import { useCollectionAudio } from './useCollectionAudio';

/** Queue panel: now playing, transport, progress and a per-surah queue list. */
export function CollectionAudioQueue() {
  const c = useUi().collection;
  const mounted = useMounted();
  const { sections } = useCollection();
  const { current, isPlaying, playSection } = useCollectionAudio();
  const currentTime = useAudioStore((s) => s.currentTime);
  const duration = useAudioStore((s) => s.duration);
  const next = useAudioStore((s) => s.next);
  const prev = useAudioStore((s) => s.prev);
  const setPlaying = useAudioStore((s) => s.setPlaying);
  const reset = useAudioStore((s) => s.reset);

  const here = mounted && current ? sections.find((s) => s.surah === current.surahNumber) : undefined;
  const pct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  const ctl = 'flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface text-ink-2 hover:bg-surface-2';

  return (
    <div>
      <h3 className="qp-eyebrow mb-2.5">{c.queue}</h3>
      {here && current ? (
        <div className="rounded-lg border border-line bg-surface p-3">
          <p className="text-[11px] uppercase tracking-wider text-ink-muted">{c.nowPlaying}</p>
          <p className="mt-0.5 truncate text-sm font-semibold text-ink">
            {here.name}
            {current.ayahNumber > 0 && <span className="font-normal text-ink-muted"> · {current.surahNumber}:{current.ayahNumber}</span>}
          </p>
          <div
            role="progressbar"
            aria-label={c.nowPlaying}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(pct)}
            className="mt-2.5 h-1 overflow-hidden rounded-full bg-line"
          >
            <div className="h-full bg-[var(--accent)]" style={{ width: `${pct}%` }} />
          </div>
          <div className="mt-2.5 flex items-center justify-between">
            <button type="button" aria-label={c.previous} onClick={prev} className={ctl}>
              <SkipBack className="h-4 w-4" aria-hidden />
            </button>
            <button
              type="button"
              aria-label={isPlaying ? c.pauseSurah : c.playSurah}
              onClick={() => setPlaying(!isPlaying)}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-contrast)]"
            >
              {isPlaying ? <Pause className="h-4 w-4" aria-hidden /> : <Play className="h-4 w-4" aria-hidden />}
            </button>
            <button type="button" aria-label={c.next} onClick={next} className={ctl}>
              <SkipForward className="h-4 w-4" aria-hidden />
            </button>
            <button type="button" aria-label="Clear queue" onClick={reset} className={ctl}>
              <X className="h-4 w-4" aria-hidden />
            </button>
          </div>
        </div>
      ) : (
        <p className="rounded-lg border border-dashed border-line px-3 py-3 text-xs leading-5 text-ink-muted">{c.queueEmpty}</p>
      )}
      <ol className="mt-2 space-y-0.5">
        {sections.map((s) => {
          const on = here?.id === s.id;
          return (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => playSection(s)}
                aria-label={`${on && isPlaying ? c.pauseSurah : c.playSurah}: ${s.name}`}
                className={cn(
                  'flex min-h-10 w-full items-center gap-2 rounded-md px-2 text-start text-sm transition hover:bg-surface-2',
                  on ? 'font-semibold text-ink' : 'text-ink-2',
                )}
              >
                {on && isPlaying ? <Pause className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden /> : <Play className="h-3.5 w-3.5 text-ink-muted" aria-hidden />}
                <span className="truncate">
                  {s.surah}. {s.name}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
