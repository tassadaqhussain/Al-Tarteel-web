'use client';

import { useState } from 'react';
import { Headphones, Heart, Loader2, Pause } from 'lucide-react';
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
import { SectionHeading } from './SectionHeading';

/** No licensed portraits are held, so reciters show their initials. */
export type ReciterPreview = Pick<ReciterDirectoryEntry, 'slug' | 'audioSlug' | 'name' | 'initials' | 'origin' | 'style' | 'nameArabic' | 'shortBio'>;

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
    <li className="qp-panel qp-card-lift relative flex gap-3 p-3">
      {/* No licensed portraits are held, so an arch with initials stands in. */}
      <span aria-hidden className="flex h-28 w-24 shrink-0 items-center justify-center rounded-t-full rounded-b-xl border border-[rgb(var(--c-gold))] bg-[rgb(var(--qp-teal-soft))] font-serif text-2xl font-bold text-[rgb(var(--qp-brand))]">
        {reciter.initials}
      </span>
      <div className="min-w-0 flex-1" lang="en">
        <h3 className="qp-heading pe-12 font-serif text-base font-bold leading-snug">
          <Link href={`/reciters/${reciter.slug}`} className="after:absolute after:inset-0 after:rounded-[14px]">
            {reciter.name}
          </Link>
        </h3>
        <p className="pe-12 text-end font-arabic text-lg leading-relaxed text-ink" lang="ar" dir="rtl">{reciter.nameArabic}</p>
        <p className="text-xs font-medium text-ink-2">{fmt(j.reciterStyle, { style: reciter.style, origin: reciter.origin })}</p>
        <p className="mt-1 line-clamp-3 text-[13px] leading-snug text-ink-2">{reciter.shortBio}</p>
      </div>
      <div className="absolute end-2 top-2 z-10 flex flex-col gap-1">
        <button
          type="button"
          onClick={() => void toggle()}
          aria-label={`${active ? j.pauseSample : j.playSample}: ${reciter.name}`}
          className={cn(
            'flex h-11 w-11 items-center justify-center rounded-full border border-[var(--accent)] transition',
            active ? 'bg-[var(--accent)] text-[var(--accent-contrast)]' : 'bg-surface text-[var(--accent)] hover:bg-surface-3',
          )}
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
          ) : active ? (
            <Pause className="h-4 w-4" aria-hidden />
          ) : (
            <Headphones className="h-4 w-4" aria-hidden />
          )}
        </button>
        <button
          type="button"
          onClick={() => toggleFavorite(reciter.slug)}
          aria-pressed={mounted && favorite}
          aria-label={fmt(favorite ? j.unfavorite : j.favorite, { name: reciter.name })}
          className="flex h-11 w-11 items-center justify-center rounded-full text-ink-muted hover:text-[var(--accent)]"
        >
          <Heart className={cn('h-4 w-4', mounted && favorite && 'fill-[rgb(var(--qp-coral))] text-[rgb(var(--qp-coral))]')} aria-hidden />
        </button>
      </div>
    </li>
  );
}

export function FeaturedReciters({ reciters }: { reciters: ReciterPreview[] }) {
  const ui = useUi();
  const h = ui.homeV3;
  return (
    <section aria-labelledby="reciters-title" className="qp-shell pt-8">
      <SectionHeading id="reciters-title" title={h.listenTitle} subtitle={h.listenSub} href="/reciters" action={ui.journey.exploreAllReciters} />
      <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
        {reciters.map((r) => (
          <ReciterListItem key={r.slug} reciter={r} />
        ))}
      </ul>
    </section>
  );
}
