'use client';

import { Brain, ChevronLeft, ChevronRight, Library, Play, RotateCcw } from 'lucide-react';
import { useUi } from '@/components/i18n/LocaleProvider';
import { useMounted } from '@/components/journey/useJourney';
import { useCollectionStore, useCollectionView } from '@/stores/collectionStore';
import { useCollection, useReadingView } from './CollectionProvider';
import { goToSection, prefersReducedMotion } from './navigation';
import { useCollectionAudio } from './useCollectionAudio';

const btn = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-line bg-surface px-3.5 text-sm font-semibold text-ink-2 hover:bg-surface-2';

/** Previous / next surah in focused view, and the end-of-collection choices. */
export function CollectionPager({ hasRelated }: { hasRelated: boolean }) {
  const c = useUi().collection;
  const mounted = useMounted();
  const { sections } = useCollection();
  const audio = useCollectionAudio(c.audioError);
  const view = useReadingView();
  const activeId = useCollectionView((s) => s.activeSection);
  const setMode = useCollectionStore((s) => s.setMode);
  const memorize = useCollectionStore((s) => s.mode === 'memorize');
  if (!mounted) return null;

  const focused = view === 'focus' || memorize;
  const index = Math.max(0, sections.findIndex((s) => s.id === activeId));
  const previous = focused ? sections[index - 1] : undefined;
  const next = focused ? sections[index + 1] : undefined;
  const atEnd = !focused || !next;

  return (
    <div className="mt-4 space-y-3">
      {focused && sections.length > 1 && (
        <nav aria-label={c.surahNav} className="flex items-center justify-between gap-2">
          {previous ? (
            <button type="button" className={btn} onClick={() => goToSection(previous.id)}>
              <ChevronLeft className="h-4 w-4 rtl:rotate-180" aria-hidden />
              {c.previous}
            </button>
          ) : (
            <span />
          )}
          {next && (
            <>
              <p className="min-w-0 truncate text-center text-xs text-ink-muted">
                {c.upNext}{' '}
                <span className="font-semibold text-ink">
                  <bdi>{next.surah}.</bdi> {next.name}
                </span>
              </p>
              <button type="button" className={btn} onClick={() => goToSection(next.id)}>
                {c.next}
                <ChevronRight className="h-4 w-4 rtl:rotate-180" aria-hidden />
              </button>
            </>
          )}
        </nav>
      )}
      {atEnd && (
        <section aria-label={c.endTitle} className="qc-card border-[rgb(var(--qr-gold)/0.7)] px-4 py-5 text-center">
          <h2 className="font-serif text-lg font-bold text-ink">{c.endTitle}</h2>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            <button type="button" className={btn} onClick={() => goToSection(sections[0].id)}>
              <RotateCcw className="h-4 w-4" aria-hidden />
              {c.readAgain}
            </button>
            <button type="button" className={btn} onClick={() => void audio.playAll(true)}>
              <Play className="h-4 w-4" aria-hidden />
              {c.playAgain}
            </button>
            <button
              type="button"
              className={btn}
              onClick={() => {
                setMode('memorize');
                goToSection('collection-reader');
                useCollectionView.getState().setActiveSection(sections[0].id);
              }}
            >
              <Brain className="h-4 w-4" aria-hidden />
              {c.modeMemorize}
            </button>
            {hasRelated && (
              <button
                type="button"
                className={btn}
                onClick={() => document.getElementById('related-collections')?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' })}
              >
                <Library className="h-4 w-4" aria-hidden />
                {c.related}
              </button>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
