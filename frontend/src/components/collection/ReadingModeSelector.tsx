'use client';

import { BookText, Languages, Brain, ScrollText } from 'lucide-react';
import { useUi } from '@/components/i18n/LocaleProvider';
import { useMounted } from '@/components/journey/useJourney';
import { cn } from '@/lib/utils';
import { useCollectionStore, type CollectionReadingMode } from '@/stores/collectionStore';

export const MODES: { id: CollectionReadingMode; icon: typeof BookText }[] = [
  { id: 'translation', icon: BookText },
  { id: 'mushaf', icon: ScrollText },
  { id: 'wbw', icon: Languages },
  { id: 'memorize', icon: Brain },
];

export function useModeLabels(): Record<CollectionReadingMode, string> {
  const c = useUi().collection;
  return { translation: c.modeTranslation, mushaf: c.modeMushaf, wbw: c.modeWordByWord, memorize: c.modeMemorize };
}

/** Four-way reading mode switch. */
export function ReadingModeSelector() {
  const c = useUi().collection;
  const mounted = useMounted();
  const stored = useCollectionStore((s) => s.mode);
  const setMode = useCollectionStore((s) => s.setMode);
  const mode = mounted ? stored : 'translation';
  const label = useModeLabels();
  return (
    <div role="radiogroup" aria-label={c.mode} className="grid grid-cols-2 gap-1.5">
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
              'flex min-h-11 flex-col items-center justify-center gap-1 rounded-lg border px-1.5 py-1.5 text-center text-xs font-medium leading-tight transition-colors',
              on ? 'border-[var(--accent)] bg-[rgb(var(--qr-active))] text-ink' : 'border-line bg-surface text-ink-2 hover:bg-surface-2',
            )}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden />
            <span>{label[id]}</span>
          </button>
        );
      })}
    </div>
  );
}
