'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ArrowRight, Loader2, Pause, Play } from 'lucide-react';
import Link from '@/components/i18n/LocaleLink';
import { useAppLocale, useUi } from '@/components/i18n/LocaleProvider';
import type { ReciterDirectoryEntry } from '@/lib/reciters-data';
import type { AppLocale } from '@/lib/i18n/app-locales';
import { getLandingCopy } from '@/lib/i18n/landing-copy';
import { useAudioStore } from '@/stores/audioStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { startSurahPlayback } from '@/lib/audio/playback';
import { trackSelectContent } from '@/lib/analytics';
import { fmt } from '@/lib/i18n/format';
import { cn } from '@/lib/utils';
import { OrnamentalSectionHeading } from './SectionHeading';

const ARTWORKS = [
  { src: '/images/reciter-art-1.jpg', alt: 'Warm golden mosque dome framed by a sandstone arch' },
  { src: '/images/reciter-art-2.jpg', alt: 'Warm golden dawn over classical Islamic mosque domes and minarets' },
  { src: '/images/reciter-art-3.jpg', alt: 'Sunlit architectural silhouette of grand mosque minarets and dome' },
] as const;

const SAMPLE_DURATIONS = ['2:30', '3:12', '2:46'];

const WAVE_BARS: readonly number[][] = [
  [22, 36, 52, 40, 74, 58, 86, 48, 66, 92, 54, 42, 78, 96, 62, 70, 44, 88, 64, 94, 52, 76, 82, 46, 68, 90, 56, 72, 48, 84, 60, 78, 44, 64, 86, 52, 70, 42, 60, 48, 34, 24],
  [20, 42, 34, 64, 82, 54, 44, 76, 94, 68, 48, 62, 88, 60, 46, 74, 84, 52, 70, 96, 64, 44, 80, 62, 50, 72, 86, 58, 42, 76, 90, 54, 66, 48, 78, 60, 46, 58, 40, 32, 26, 20],
  [26, 44, 66, 52, 40, 80, 92, 62, 48, 74, 68, 88, 54, 44, 82, 94, 60, 50, 76, 86, 56, 68, 46, 80, 72, 54, 64, 88, 58, 48, 74, 84, 52, 66, 44, 72, 56, 46, 38, 30, 24, 18],
];

export type ReciterPreview = Pick<ReciterDirectoryEntry, 'slug' | 'audioSlug' | 'name' | 'initials' | 'origin' | 'style'>;

function formatClock(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

function ReciterListItem({
  reciter,
  index,
  description,
}: {
  reciter: ReciterPreview;
  index: number;
  description: string;
}) {
  const j = useUi().journey;
  const activeSlug = useAudioStore((s) => s.reciterSlug);
  const isPlaying = useAudioStore((s) => s.isPlaying);
  const currentTime = useAudioStore((s) => s.currentTime);
  const duration = useAudioStore((s) => s.duration);
  const isBuffering = useAudioStore((s) => s.isBuffering);
  const setPlaying = useAudioStore((s) => s.setPlaying);
  const setReciter = useAudioStore((s) => s.setReciter);
  const setReciterSlug = useSettingsStore((s) => s.setReciterSlug);
  const [loading, setLoading] = useState(false);

  const isSelected = activeSlug === reciter.audioSlug;
  const active = Boolean(isSelected && isPlaying);
  const progress = isSelected && duration > 0 ? Math.min(1, Math.max(0, currentTime / duration)) : 0;
  const artwork = ARTWORKS[index % ARTWORKS.length];
  const bars = WAVE_BARS[index % WAVE_BARS.length];
  const sampleDuration = SAMPLE_DURATIONS[index % SAMPLE_DURATIONS.length];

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

  const handleSeek = (barIdx: number) => {
    if (!isSelected || duration <= 0) {
      void toggle();
      return;
    }
    const audioEl = document.querySelector<HTMLAudioElement>('audio[data-qp-audio]');
    if (!audioEl || !Number.isFinite(audioEl.duration) || audioEl.duration <= 0) return;
    audioEl.currentTime = ((barIdx + 0.5) / bars.length) * audioEl.duration;
  };

  const timeDisplay =
    isSelected && duration > 0
      ? `${formatClock(currentTime)} / ${formatClock(duration)}`
      : `0:00 / ${sampleDuration}`;

  return (
    <li
      className={cn(
        'flex flex-col gap-3 rounded-2xl border bg-white px-4 py-3 shadow-[0_2px_8px_rgba(16,47,44,0.03)] transition sm:flex-row sm:items-center sm:gap-5 sm:px-5 sm:py-3.5 dark:bg-[#132522]',
        active
          ? 'border-[#B89A5F] ring-1 ring-[#B89A5F]/30'
          : 'border-[#E2D9C8] hover:border-[#CFC0A2] dark:border-[#264640] dark:hover:border-[#3A635B]',
      )}
    >
      <div className="flex min-w-0 items-center gap-3.5 sm:w-[275px] sm:shrink-0 md:w-[300px]">
        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-[#DFD2B7] bg-[#F5F0E4] dark:border-[#2C4E48]">
          <Image src={artwork.src} alt={artwork.alt} fill sizes="56px" className="object-cover" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="qp-heading truncate font-serif text-[15px] font-bold leading-snug sm:text-base">
            <Link
              href={`/reciters/${reciter.slug}`}
              className="transition hover:text-[#123F3B] hover:underline hover:underline-offset-4 dark:hover:text-[#D8BE84]"
            >
              {reciter.name}
            </Link>
          </h3>
          <p className="mt-0.5 line-clamp-2 text-xs leading-snug text-[#52635F] dark:text-[#9CB0AA]">
            {description}
          </p>
        </div>
      </div>

      <div className="flex flex-1 items-center gap-3.5 sm:gap-4">
        <button
          type="button"
          onClick={() => void toggle()}
          aria-pressed={active}
          aria-label={`${active ? j.pauseSample : j.playSample}: ${reciter.name}`}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#123F3B] text-white shadow-sm transition hover:bg-[#0C302D] dark:bg-[#1E5B55] dark:hover:bg-[#174A45]"
        >
          {loading || (active && isBuffering) ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : active ? (
            <Pause className="h-4 w-4 fill-current" aria-hidden="true" />
          ) : (
            <Play className="h-4 w-4 translate-x-px fill-current" aria-hidden="true" />
          )}
        </button>

        {/* Interactive seekable waveform */}
        <div
          role="group"
          aria-label={`Audio progress for ${reciter.name}`}
          className="flex h-8 flex-1 items-center gap-[3px]"
          dir="ltr"
        >
          {bars.map((heightPct, idx) => {
            const ratio = (idx + 1) / bars.length;
            const filled = isSelected && progress > 0 && ratio <= progress + 0.02;
            return (
              <button
                key={idx}
                type="button"
                tabIndex={-1}
                onClick={() => handleSeek(idx)}
                aria-label={`Jump to ${Math.round(ratio * 100)}%`}
                className="group flex h-full flex-1 items-center justify-center"
              >
                <span
                  style={{ height: `${heightPct}%` }}
                  className={cn(
                    'block w-[2.5px] rounded-full transition-colors duration-150',
                    filled
                      ? 'bg-[#123F3B] dark:bg-[#D8BE84]'
                      : isSelected
                        ? 'bg-[#B89A5F]/55 group-hover:bg-[#123F3B]/75'
                        : 'bg-[#7A8B87]/45 group-hover:bg-[#123F3B]/65 dark:bg-[#5E7670]/55',
                  )}
                />
              </button>
            );
          })}
        </div>

        <span className="w-[70px] shrink-0 text-end text-xs font-medium tabular-nums text-[#52635F] dark:text-[#A5B8B2]" dir="ltr">
          {timeDisplay}
        </span>
      </div>
    </li>
  );
}

export function FeaturedReciters({
  reciters,
  locale,
}: {
  reciters: ReciterPreview[];
  locale?: AppLocale;
}) {
  const ctxLocale = useAppLocale();
  const activeLocale = locale ?? ctxLocale;
  const ui = useUi();
  const c = getLandingCopy(activeLocale, ui);

  return (
    <section
      aria-labelledby="reciters-title"
      className="mx-auto w-full max-w-[1040px] px-4 py-5 sm:px-6 sm:py-6"
    >
      <OrnamentalSectionHeading
        id="reciters-title"
        title={c.recitationsTitle}
        subtitle={c.recitationsSubtitle}
      />

      <ul className="space-y-2.5">
        {reciters.map((r, i) => (
          <ReciterListItem
            key={r.slug}
            reciter={r}
            index={i}
            description={
              c.reciterDescriptions
                ? c.reciterDescriptions[i % c.reciterDescriptions.length]
                : fmt(ui.journey.reciterStyle, { style: r.style, origin: r.origin })
            }
          />
        ))}
      </ul>

      <div className="mt-3.5 flex justify-center">
        <Link
          href="/reciters"
          className="inline-flex min-h-9 items-center gap-1.5 rounded-xl px-3.5 text-sm font-semibold text-[#123F3B] transition hover:bg-[#F0E7D5]/60 hover:text-[#0C302D] dark:text-[#D8BE84] dark:hover:bg-[#1A3531]"
        >
          <span>{c.browseReciters}</span>
          <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
