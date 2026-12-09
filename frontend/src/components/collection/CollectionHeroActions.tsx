'use client';

import { Bookmark, BookmarkCheck, BookOpen, Brain, Pause, Play } from 'lucide-react';
import { useMounted } from '@/components/journey/useJourney';
import { useAudioStore } from '@/stores/audioStore';
import { useCollectionStore } from '@/stores/collectionStore';
import type { UiDict } from '@/lib/i18n/ui/en';
import { cn } from '@/lib/utils';
import { useCollection } from './CollectionProvider';
import { useCollectionAudio } from './useCollectionAudio';
import { scrollToSection } from './CollectionScrollSpy';

export function CollectionHeroActions({
  slug,
  firstSectionId,
  labels,
}: {
  slug: string;
  firstSectionId: string;
  labels: UiDict['collection'];
}) {
  const mounted = useMounted();
  const { sections } = useCollection();
  const { playAll } = useCollectionAudio();
  const playing = useAudioStore((s) => s.isPlaying);
  const inCollection = useAudioStore((s) => {
    const cur = s.playlist[s.currentIndex];
    return !!cur && sections.some((x) => x.surah === cur.surahNumber);
  });
  const setMode = useCollectionStore((s) => s.setMode);
  const saved = useCollectionStore((s) => s.saved.includes(slug));
  const toggleSaved = useCollectionStore((s) => s.toggleSaved);
  const isSaved = mounted && saved;
  const showPause = mounted && playing && inCollection;

  const btn =
    'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[rgb(var(--qp-gold-muted))]';

  return (
    <div className="mt-5 flex flex-wrap gap-2.5 sm:mt-6">
      <button
        type="button"
        onClick={() => (showPause ? useAudioStore.getState().setPlaying(false) : void playAll())}
        className={cn(btn, 'bg-[rgb(var(--qp-gold-muted))] text-[#172620] hover:bg-[#E3D3AE]')}
      >
        {showPause ? <Pause className="h-4 w-4" aria-hidden /> : <Play className="h-4 w-4" aria-hidden />}
        {showPause ? labels.pauseSurah : labels.playAll}
      </button>
      <a
        href={`#${firstSectionId}`}
        onClick={(e) => {
          e.preventDefault();
          scrollToSection(firstSectionId);
        }}
        className={cn(btn, 'border border-white/35 text-white hover:bg-white/10')}
      >
        <BookOpen className="h-4 w-4" aria-hidden />
        {labels.startReading}
      </a>
      <button
        type="button"
        onClick={() => {
          setMode('memorize');
          scrollToSection(firstSectionId);
        }}
        className={cn(btn, 'border border-white/35 text-white hover:bg-white/10')}
      >
        <Brain className="h-4 w-4" aria-hidden />
        {labels.startMemorizing}
      </button>
      <button
        type="button"
        aria-pressed={isSaved}
        aria-label={isSaved ? labels.saved : labels.save}
        onClick={() => toggleSaved(slug)}
        className={cn(btn, 'border border-white/35 text-white hover:bg-white/10 max-sm:w-11 max-sm:px-0')}
      >
        {isSaved ? <BookmarkCheck className="h-4 w-4" aria-hidden /> : <Bookmark className="h-4 w-4" aria-hidden />}
        <span className="max-sm:sr-only">{isSaved ? labels.saved : labels.save}</span>
      </button>
    </div>
  );
}
