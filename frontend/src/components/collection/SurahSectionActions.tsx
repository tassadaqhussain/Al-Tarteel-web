'use client';

import { ExternalLink, Pause, Play } from 'lucide-react';
import Link from '@/components/i18n/LocaleLink';
import { useUi } from '@/components/i18n/LocaleProvider';
import { useMounted } from '@/components/journey/useJourney';
import { useAudioStore } from '@/stores/audioStore';
import type { CollectionSectionLite } from './CollectionProvider';
import { useCollectionAudio } from './useCollectionAudio';

export function SurahSectionActions({ section }: { section: CollectionSectionLite }) {
  const c = useUi().collection;
  const mounted = useMounted();
  const audio = useCollectionAudio(c.audioError);
  const on = useAudioStore((s) => s.isPlaying && s.playlist[s.currentIndex]?.surahNumber === section.surah);
  const playing = mounted && on;
  const base = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-3.5 text-sm font-semibold transition-colors';
  return (
    <div className="mt-3 flex flex-wrap justify-center gap-2">
      <button type="button" onClick={() => void audio.playSurah(section)} className={`${base} bg-[var(--accent)] text-[var(--accent-contrast)] hover:opacity-90`}>
        {playing ? <Pause className="h-4 w-4" aria-hidden /> : <Play className="h-4 w-4" aria-hidden />}
        {playing ? c.pauseSurah : c.playSurah}
      </button>
      <Link href={section.href} className={`${base} border border-[rgb(var(--qr-gold)/0.7)] bg-surface text-ink hover:border-[var(--accent)]`}>
        <ExternalLink className="h-4 w-4" aria-hidden />
        {c.openSurah}
      </Link>
    </div>
  );
}
