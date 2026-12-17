'use client';

import { useState } from 'react';
import { Headphones, Heart, Loader2, Pause, Play } from 'lucide-react';
import Link from '@/components/i18n/LocaleLink';
import { useUi } from '@/components/i18n/LocaleProvider';
import { useMounted } from '@/components/journey/useJourney';
import type { ReciterDirectoryEntry } from '@/lib/reciters-data';
import { useAudioStore } from '@/stores/audioStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { useFavoriteRecitersStore } from '@/stores/favoriteRecitersStore';
import { startSurahPlayback } from '@/lib/audio/playback';
import { trackSelectContent } from '@/lib/analytics';
import { fmt } from '@/lib/i18n/format';
import { cn } from '@/lib/utils';
import { ColumnHeading } from './ColumnHeading';

/** No licensed portraits are held, so reciters show their initials. */
export type ReciterPreview = Pick<ReciterDirectoryEntry, 'slug' | 'audioSlug' | 'name' | 'initials' | 'origin' | 'style'>;

function ReciterListItem({ reciter }: { reciter: ReciterPreview }) {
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

  return (
    <li className="qp-row flex min-h-[84px] flex-1 items-center gap-2.5 px-4 py-3">
      <span
        aria-hidden
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[rgb(var(--c-gold))] bg-surface-2 font-serif text-sm font-bold text-[rgb(var(--qp-gold-text))]"
      >
        {reciter.initials}
      </span>
      <div className="min-w-0 flex-1" lang="en">
        <h3 className="qp-heading text-sm font-semibold leading-snug">
          <Link href={`/reciters/${reciter.slug}`} className="hover:text-[var(--accent)] hover:underline">
            {reciter.name}
          </Link>
        </h3>
        <p className="text-xs text-ink-muted">{fmt(j.reciterStyle, { style: reciter.style, origin: reciter.origin })}</p>
      </div>
      <button
        type="button"
        onClick={() => toggleFavorite(reciter.slug)}
        aria-pressed={mounted && favorite}
        aria-label={fmt(favorite ? j.unfavorite : j.favorite, { name: reciter.name })}
        className="flex h-11 w-8 shrink-0 items-center justify-center rounded-full text-ink-faint hover:text-[var(--accent)]"
      >
        <Heart className={cn('h-4 w-4', mounted && favorite && 'fill-[rgb(var(--qp-coral))] text-[rgb(var(--qp-coral))]')} aria-hidden />
      </button>
      <button
        type="button"
        onClick={() => void toggle()}
        aria-label={`${active ? j.pauseSample : j.playSample}: ${reciter.name}`}
        className={cn(
          'flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[rgb(var(--qp-teal))] transition',
          active ? 'bg-[var(--accent)] text-[var(--accent-contrast)]' : 'text-[var(--accent)] hover:bg-surface-3',
        )}
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
        ) : active ? (
          <Pause className="h-4 w-4" aria-hidden />
        ) : (
          <Play className="h-4 w-4 translate-x-px" aria-hidden />
        )}
      </button>
    </li>
  );
}

export function FeaturedReciters({ reciters, className }: { reciters: ReciterPreview[]; className?: string }) {
  const ui = useUi();
  return (
    <section aria-labelledby="reciters-title" className={cn('qp-panel flex min-w-0 flex-col overflow-hidden', className)}>
      <ColumnHeading
        id="reciters-title"
        title={ui.chrome.reciters}
        icon={<Headphones className="h-[18px] w-[18px]" aria-hidden />}
        href="/reciters"
        action={ui.journey.exploreAllReciters}
      />
      <ul className="flex flex-1 flex-col divide-y divide-line">
        {reciters.map((r) => (
          <ReciterListItem key={r.slug} reciter={r} />
        ))}
      </ul>
    </section>
  );
}
