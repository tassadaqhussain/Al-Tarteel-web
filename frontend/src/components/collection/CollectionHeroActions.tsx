'use client';

import { Bookmark, BookmarkCheck, BookOpen, Brain, Loader2, Pause, Play } from 'lucide-react';
import { useMounted } from '@/components/journey/useJourney';
import { useAudioStore } from '@/stores/audioStore';
import { useCollectionStore, useCollectionView } from '@/stores/collectionStore';
import type { UiDict } from '@/lib/i18n/ui/en';
import { cn } from '@/lib/utils';
import { goToSection } from './navigation';
import { useAllPlaying, useCollectionAudio } from './useCollectionAudio';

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
  const audio = useCollectionAudio(labels.audioError);
  const playing = useAllPlaying();
  const preparing = useCollectionView((s) => s.preparing);
  const mode = useCollectionStore((s) => s.mode);
  const setMode = useCollectionStore((s) => s.setMode);
  const saved = useCollectionStore((s) => s.saved.includes(slug));
  const toggleSaved = useCollectionStore((s) => s.toggleSaved);
  const isSaved = mounted && saved;
  const showPause = mounted && playing;

  const btn =
    'inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg px-2 text-[13px] font-semibold leading-tight transition-colors sm:gap-2 sm:px-4 sm:text-sm';
  const ghost = 'border border-[#FAF7F1]/40 bg-[rgb(var(--qc-hero)/0.7)] text-[#FAF7F1] hover:bg-white/10';

  return (
    <div className="mt-3 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
      <button
        type="button"
        onClick={() => (showPause ? useAudioStore.getState().setPlaying(false) : void audio.playAll())}
        aria-busy={preparing}
        className={cn(btn, 'bg-[rgb(var(--qc-play-gold))] text-[#10283F] hover:brightness-105')}
      >
        {preparing ? (
          <Loader2 className="h-4 w-4 motion-safe:animate-spin" aria-hidden />
        ) : showPause ? (
          <Pause className="h-4 w-4" aria-hidden />
        ) : (
          <Play className="h-4 w-4" aria-hidden />
        )}
        {showPause ? labels.pauseSurah : labels.playAll}
      </button>
      <button
        type="button"
        onClick={() => {
          if (mode === 'memorize') setMode('translation');
          goToSection(firstSectionId);
        }}
        className={cn(btn, ghost)}
      >
        <BookOpen className="h-4 w-4" aria-hidden />
        {labels.startReading}
      </button>
      <button
        type="button"
        onClick={() => {
          setMode('memorize');
          goToSection('collection-reader');
        }}
        className={cn(btn, ghost)}
      >
        <Brain className="h-4 w-4" aria-hidden />
        {labels.modeMemorize}
      </button>
      <button type="button" aria-pressed={isSaved} onClick={() => toggleSaved(slug)} className={cn(btn, ghost)}>
        {isSaved ? <BookmarkCheck className="h-4 w-4" aria-hidden /> : <Bookmark className="h-4 w-4" aria-hidden />}
        {isSaved ? labels.saved : labels.save}
      </button>
    </div>
  );
}
