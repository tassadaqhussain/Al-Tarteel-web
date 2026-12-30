'use client';

import { useState } from 'react';
import { Loader2, Pause, Play } from 'lucide-react';
import Link from '@/components/i18n/LocaleLink';
import { useUi } from '@/components/i18n/LocaleProvider';
import type { ReciterDirectoryEntry } from '@/lib/reciters-data';
import { useAudioStore } from '@/stores/audioStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { startSurahPlayback } from '@/lib/audio/playback';
import { trackSelectContent } from '@/lib/analytics';
import { fmt } from '@/lib/i18n/format';
import { cn } from '@/lib/utils';
import { OrnamentalSectionHeading } from './SectionHeading';
import { SceneArt, type Scene } from './SceneArt';

const SCENES: Scene[] = ['mosque', 'dome', 'kaaba'];
const SAMPLE_DURATIONS = ['2:30', '3:12', '2:46'];
const WAVE_BARS = [35, 62, 48, 84, 56, 92, 42, 74, 88, 52, 68, 95, 44, 78, 60, 86, 46, 70, 54, 40];

/** No licensed portraits are held, so a mosque illustration stands in. */
export type ReciterPreview = Pick<ReciterDirectoryEntry, 'slug' | 'audioSlug' | 'name' | 'initials' | 'origin' | 'style'>;

function formatClock(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

function ReciterListItem({
  reciter,
  scene,
  sampleDuration,
}: {
  reciter: ReciterPreview;
  scene: Scene;
  sampleDuration: string;
}) {
  const j = useUi().journey;
  const activeSlug = useAudioStore((s) => s.reciterSlug);
  const isPlaying = useAudioStore((s) => s.isPlaying);
  const currentTime = useAudioStore((s) => s.currentTime);
  const duration = useAudioStore((s) => s.duration);
  const setPlaying = useAudioStore((s) => s.setPlaying);
  const setReciter = useAudioStore((s) => s.setReciter);
  const setReciterSlug = useSettingsStore((s) => s.setReciterSlug);
  const [loading, setLoading] = useState(false);

  const isSelected = activeSlug === reciter.audioSlug;
  const active = Boolean(isSelected && isPlaying);

  const toggle = async () => {
    trackSelectContent('reciter', reciter.audioSlug, reciter.name);
    if (activeSlug === reciter.audioSlug) return setPlaying(!isPlaying);
    setLoading(true);
    try {
      setReciter(reciter.audioSlug);
      setReciterSlug(reciter.audioSlug);
      await startSurahPlayback({ surahNumber: 1, startAyah: 1, playing: true });
    } finally {
      setLoading(false);
    }
  };

  const timeDisplay = isSelected && duration > 0
    ? `${formatClock(currentTime)} / ${formatClock(duration)}`
    : `0:00 / ${sampleDuration}`;

  return (
    <li className="qp-card-lift relative flex items-center justify-between gap-4 rounded-xl border border-line bg-surface px-4 py-3 sm:px-5">
      <div className="flex min-w-0 items-center gap-3.5">
        <SceneArt
          scene={scene}
          className="h-14 w-14 shrink-0 rounded-lg border border-[rgb(var(--c-gold))/0.6]"
        />
        <div className="min-w-0" lang="en">
          <h3 className="qp-heading font-serif text-base font-bold leading-snug">
            <Link href={`/reciters/${reciter.slug}`} className="after:absolute after:inset-0 after:rounded-xl">
              {reciter.name}
            </Link>
          </h3>
          <p className="mt-0.5 truncate text-xs text-ink-2">
            {fmt(j.reciterStyle, { style: reciter.style, origin: reciter.origin })}
          </p>
        </div>
      </div>

      <div className="relative z-10 flex shrink-0 items-center gap-4">
        <button
          type="button"
          onClick={() => void toggle()}
          aria-label={`${active ? j.pauseSample : j.playSample}: ${reciter.name}`}
          className={cn(
            'flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition',
            active
              ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
              : 'bg-[#064536] text-[#F8F5EE] hover:opacity-90 dark:bg-[var(--accent)] dark:text-[var(--accent-contrast)]',
          )}
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : active ? (
            <Pause className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Play className="h-4 w-4 translate-x-px" aria-hidden="true" />
          )}
        </button>

        {/* Decorative waveform */}
        <div aria-hidden="true" className="hidden h-7 items-center gap-[3px] sm:flex">
          {WAVE_BARS.map((height, idx) => (
            <span
              key={idx}
              style={{ height: `${Math.round((height / 100) * 26)}px` }}
              className={cn(
                'w-[2px] rounded-full transition-colors',
                active && idx < 10 ? 'bg-[var(--accent)]' : 'bg-ink-faint/40',
              )}
            />
          ))}
        </div>

        <span className="hidden w-20 text-end text-xs tabular-nums text-ink-muted md:inline">
          {timeDisplay}
        </span>
      </div>
    </li>
  );
}

export function FeaturedReciters({ reciters }: { reciters: ReciterPreview[] }) {
  return (
    <section aria-labelledby="reciters-title" className="qp-shell py-8 sm:py-10">
      <OrnamentalSectionHeading
        id="reciters-title"
        title="Listen to recitations"
        subtitle="Experience the beauty of the Qur'an through renowned reciters."
      />
      <ul className="mx-auto max-w-4xl space-y-3">
        {reciters.map((r, i) => (
          <ReciterListItem
            key={r.slug}
            reciter={r}
            scene={SCENES[i % SCENES.length]}
            sampleDuration={SAMPLE_DURATIONS[i % SAMPLE_DURATIONS.length]}
          />
        ))}
      </ul>
    </section>
  );
}
