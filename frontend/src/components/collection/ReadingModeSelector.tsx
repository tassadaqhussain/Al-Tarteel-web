'use client';

import { BookText, Languages, Brain, ScrollText } from 'lucide-react';
import { useUi } from '@/components/i18n/LocaleProvider';
import { useMounted } from '@/components/journey/useJourney';
import { cn } from '@/lib/utils';
import { useCollectionStore, type CollectionReadingMode } from '@/stores/collectionStore';

const MODES: { id: CollectionReadingMode; icon: typeof BookText }[] = [
  { id: 'translation', icon: BookText },
  { id: 'mushaf', icon: ScrollText },
  { id: 'wbw', icon: Languages },
  { id: 'memorize', icon: Brain },
];

/** Compact four-way reading mode switch. `compact` shows icons + short labels in a row. */
export function ReadingModeSelector({ compact = false }: { compact?: boolean }) {
  const c = useUi().collection;
  const mounted = useMounted();
  const stored = useCollectionStore((s) => s.mode);
  const setMode = useCollectionStore((s) => s.setMode);
  const mode = mounted ? stored : 'translation';
  const label: Record<CollectionReadingMode, string> = {
    translation: c.modeTranslation,
    mushaf: c.modeMushaf,
    wbw: c.modeWordByWord,
    memorize: c.modeMemorize,
  };
  return (
    <div role="radiogroup" aria-label={c.mode} className={cn('grid gap-1.5', compact ? 'grid-cols-4' : 'grid-cols-2')}>
      {MODES.map(({ id, icon: Icon }) => {
        const on = mode === id;
        return (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => setMode(id)}
            className={cn(
              'flex min-h-11 items-center justify-center gap-1.5 rounded-lg border px-2 text-xs font-medium transition',
              'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--accent)]',
              compact && 'flex-col gap-0.5 py-1.5 text-[11px]',
              on
                ? 'border-[var(--accent)] bg-surface-3 text-ink'
                : 'border-line bg-surface text-ink-2 hover:bg-surface-2',
            )}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden />
            <span className="truncate">{label[id]}</span>
          </button>
        );
      })}
    </div>
  );
}
