'use client';

import { Pause, Play, Repeat, Loader2 } from 'lucide-react';
import { useUi } from '@/components/i18n/LocaleProvider';
import { useMounted } from '@/components/journey/useJourney';
import { SurahNumberBadge } from '@/components/reader/workspace/ornaments';
import { cn } from '@/lib/utils';
import { useAudioStore } from '@/stores/audioStore';
import { useCollectionView } from '@/stores/collectionStore';
import { useCollection } from './CollectionProvider';
import { useRepeatMode } from './CollectionReadingSettings';
import { countLabel } from './SurahSelectionCard';
import { useCollectionAudio, useCurrentSurah, useAllPlaying } from './useCollectionAudio';

export function Wave() {
  return (
    <svg aria-hidden focusable="false" viewBox="0 0 12 12" className="qc-wave h-3 w-3 shrink-0 fill-[var(--accent)]">
      <rect x="0" y="1" width="3" height="10" />
      <rect x="4.5" y="1" width="3" height="10" />
      <rect x="9" y="1" width="3" height="10" />
    </svg>
  );
}

/** The collection in playing order. Always plays top to bottom, never shuffled. */
export function CollectionQueue({ titled = true }: { titled?: boolean }) {
  const c = useUi().collection;
  const mounted = useMounted();
  const { sections } = useCollection();
  const audio = useCollectionAudio(c.audioError);
  const surah = useCurrentSurah();
  const isPlaying = useAudioStore((s) => s.isPlaying);
  const repeat = useRepeatMode();
  const current = mounted ? surah : null;
  const allPlaying = useAllPlaying() && mounted;
  const preparing = useCollectionView((s) => s.preparing);

  const toggle = (on: boolean) =>
    cn(
      'inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-lg border px-2 text-xs font-medium',
      on ? 'border-[var(--accent)] bg-[rgb(var(--qr-active))] text-ink' : 'border-line bg-surface text-ink-2 hover:bg-surface-2',
    );

  return (
    <section aria-label={c.queue}>
      {titled && <h2 className="font-serif text-base font-bold text-ink">{c.queue}</h2>}
      <button
        type="button"
        onClick={() => (allPlaying ? useAudioStore.getState().setPlaying(false) : void audio.playAll())}
        aria-busy={preparing}
        className="mt-2 flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-3 text-sm font-semibold text-[var(--accent-contrast)]"
      >
        {preparing ? (
          <Loader2 className="h-4 w-4 motion-safe:animate-spin" aria-hidden />
        ) : allPlaying ? (
          <Pause className="h-4 w-4" aria-hidden />
        ) : (
          <Play className="h-4 w-4" aria-hidden />
        )}
        {allPlaying ? c.pauseSurah : c.playAll}
      </button>
      <ol className="mt-2 space-y-1">
        {sections.map((s) => {
          const on = current === s.surah;
          const playing = on && isPlaying;
          return (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => void audio.playFrom(s)}
                aria-current={on ? 'true' : undefined}
                aria-label={`${playing ? c.pauseSurah : c.playSurah}: ${s.surah}. ${s.name}`}
                className={cn(
                  'flex min-h-12 w-full items-center gap-2 rounded-lg border px-2 py-1 text-start transition-colors',
                  on ? 'border-[var(--accent)] bg-[rgb(var(--qr-active))]' : 'border-transparent hover:bg-surface-2',
                )}
              >
                <SurahNumberBadge number={s.surah} className="h-8 w-8" />
                <span className="min-w-0 flex-1">
                  <span className="qc-name block truncate text-sm font-medium text-ink">{s.name}</span>
                  <span className="block text-xs text-ink-muted">{countLabel(c, s)}</span>
                </span>
                {playing && <Wave />}
                {playing ? <Pause className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden /> : <Play className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden />}
              </button>
            </li>
          );
        })}
      </ol>
      <div className="mt-2 flex gap-1.5">
        <button type="button" aria-pressed={repeat.mode === 'surah'} onClick={() => audio.setRepeat(repeat.mode === 'surah' ? 'off' : 'surah')} className={toggle(repeat.mode === 'surah')}>
          <Repeat className="h-3.5 w-3.5" aria-hidden />
          {c.repeatSurah}
        </button>
        <button type="button" aria-pressed={repeat.mode === 'collection'} onClick={() => audio.setRepeat(repeat.mode === 'collection' ? 'off' : 'collection')} className={toggle(repeat.mode === 'collection')}>
          <Repeat className="h-3.5 w-3.5" aria-hidden />
          {c.repeatCollection}
        </button>
      </div>
    </section>
  );
}
