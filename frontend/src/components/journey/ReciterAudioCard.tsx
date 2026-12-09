'use client';

import { useState } from 'react';
import Link from '@/components/i18n/LocaleLink';
import { Heart, Loader2, Pause, Play } from 'lucide-react';
import type { ReciterDirectoryEntry } from '@/lib/reciters-data';
import { useAudioStore } from '@/stores/audioStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { useFavoriteRecitersStore } from '@/stores/favoriteRecitersStore';
import { startSurahPlayback } from '@/lib/audio/playback';
import { trackSelectContent } from '@/lib/analytics';
import { useUi } from '@/components/i18n/LocaleProvider';
import { fmt } from '@/lib/i18n/format';
import { cn } from '@/lib/utils';
import { useMounted } from './useJourney';

/**
 * Audio-library style reciter card. We have no verified portraits, so the
 * avatar is a branded initials medallion (gold outline on parchment).
 */
export function ReciterAudioCard({ reciter }: { reciter: ReciterDirectoryEntry }) {
  const j = useUi().journey;
  const mounted = useMounted();
  const activeSlug = useAudioStore((s) => s.reciterSlug);
  const isPlaying = useAudioStore((s) => s.isPlaying);
  const setPlaying = useAudioStore((s) => s.setPlaying);
  const setReciter = useAudioStore((s) => s.setReciter);
  const setReciterSlug = useSettingsStore((s) => s.setReciterSlug);
  const favorite = useFavoriteRecitersStore((s) => s.slugs.includes(reciter.slug));
  const toggleFavorite = useFavoriteRecitersStore((s) => s.toggle);
  const [loading, setLoading] = useState(false);
  const active = Boolean(activeSlug === reciter.audioSlug && isPlaying);

  const playSample = async () => {
    trackSelectContent('reciter', reciter.audioSlug, reciter.name);
    if (activeSlug === reciter.audioSlug) {
      setPlaying(!isPlaying);
      return;
    }
    setLoading(true);
    try {
      setReciter(reciter.audioSlug);
      setReciterSlug(reciter.audioSlug);
      await startSurahPlayback({ surahNumber: 1, startAyah: 1, playing: true });
    } finally {
      setLoading(false);
    }
  };

  return (
    <article
      className={cn(
        'qp-card relative flex flex-col items-center p-5 text-center transition',
        active ? 'border-[var(--accent)]' : 'hover:border-[rgb(var(--c-gold))]/60',
      )}
    >
      <button
        type="button"
        onClick={() => toggleFavorite(reciter.slug)}
        aria-pressed={mounted && favorite}
        aria-label={fmt(favorite ? j.unfavorite : j.favorite, { name: reciter.name })}
        className="absolute end-2 top-2 flex h-11 w-11 items-center justify-center rounded-full text-ink-muted transition hover:text-[var(--accent)]"
      >
        <Heart
          className={cn('h-5 w-5', mounted && favorite && 'fill-[rgb(var(--c-gold))] text-[rgb(var(--c-gold))]')}
          aria-hidden
        />
      </button>

      <span
        className={cn(
          'flex h-20 w-20 items-center justify-center rounded-full border-2 font-serif text-xl font-bold',
          active
            ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)]'
            : 'border-[rgb(var(--c-gold))] bg-surface-2 text-[rgb(var(--qp-gold-text))]',
        )}
        aria-hidden
      >
        {reciter.initials}
      </span>

      <h3 className="mt-3 text-sm font-bold text-ink">
        <Link href={`/reciters/${reciter.slug}`} className="hover:text-[var(--accent)] hover:underline">
          {reciter.name}
        </Link>
      </h3>
      <p className="font-arabic text-base leading-snug text-ink-2" dir="rtl" lang="ar">
        {reciter.nameArabic}
      </p>
      <p className="mt-0.5 text-xs text-ink-muted">{fmt(j.reciterStyle, { style: reciter.style, origin: reciter.origin })}</p>

      <button
        type="button"
        onClick={() => void playSample()}
        className={cn(
          'mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg px-3 text-xs font-semibold transition',
          active
            ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
            : 'border border-line-strong text-ink-2 hover:border-[var(--accent)] hover:text-[var(--accent)]',
        )}
      >
        {loading ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
        ) : active ? (
          <Pause className="h-3.5 w-3.5" aria-hidden />
        ) : (
          <Play className="h-3.5 w-3.5" aria-hidden />
        )}
        {active ? j.pauseSample : j.playSample}
      </button>
    </article>
  );
}
