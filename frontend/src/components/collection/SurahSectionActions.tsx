'use client';

import { ExternalLink, Pause, Play } from 'lucide-react';
import Link from '@/components/i18n/LocaleLink';
import { useUi } from '@/components/i18n/LocaleProvider';
import { useMounted } from '@/components/journey/useJourney';
import type { CollectionSectionLite } from './CollectionProvider';
import { useCollectionAudio } from './useCollectionAudio';

export function SurahSectionActions({ section }: { section: CollectionSectionLite }) {
  const c = useUi().collection;
  const mounted = useMounted();
  const { playSection, current, isPlaying } = useCollectionAudio();
  const playing = mounted && isPlaying && current?.surahNumber === section.surah;
  const base =
    'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-3.5 text-sm font-semibold transition sm:min-h-10 ' +
    'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]';
  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        onClick={() => void playSection(section)}
        aria-pressed={playing}
        className={`${base} bg-[var(--accent)] text-[var(--accent-contrast)] hover:opacity-90`}
      >
        {playing ? <Pause className="h-4 w-4" aria-hidden /> : <Play className="h-4 w-4" aria-hidden />}
        {playing ? c.pauseSurah : c.playSurah}
      </button>
      <Link href={section.href} className={`${base} border border-line bg-surface text-ink-2 hover:bg-surface-2`}>
        <ExternalLink className="h-4 w-4" aria-hidden />
        {c.openSurah}
      </Link>
    </div>
  );
}
