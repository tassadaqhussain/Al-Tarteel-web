'use client';

import { useEffect, useState } from 'react';
import { Mic2 } from 'lucide-react';
import { useUi } from '@/components/i18n/LocaleProvider';
import { useMounted } from '@/components/journey/useJourney';
import { ReciterSheet } from '@/components/reader/ReciterSheet';
import { audioApi } from '@/lib/api';
import { useAudioStore } from '@/stores/audioStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { useCollectionAudio } from './useCollectionAudio';

/** Current reciter; opens the shared searchable reciter picker. */
export function ReciterButton({ compact = false }: { compact?: boolean }) {
  const c = useUi().collection;
  const mounted = useMounted();
  const audio = useCollectionAudio(c.audioError);
  const reciterSlug = useSettingsStore((s) => s.reciterSlug);
  const setReciterSlug = useSettingsStore((s) => s.setReciterSlug);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState<string | null>(null);
  const active = mounted ? reciterSlug : null;

  useEffect(() => {
    if (compact) return;
    let live = true;
    audioApi
      .reciters()
      .then((list) => {
        if (live) setName((list.find((r) => r.slug === active) ?? list.find((r) => r.isDefault))?.name ?? null);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [active, compact]);

  return (
    <>
      {compact ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-haspopup="dialog"
          aria-label={c.reciter}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-ink-2"
        >
          <Mic2 className="h-4 w-4" aria-hidden />
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-haspopup="dialog"
          className="flex min-h-11 w-full items-center gap-2 rounded-lg border border-line bg-surface px-3 text-start text-sm text-ink hover:bg-surface-2"
        >
          <Mic2 className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden />
          <span className="min-w-0 flex-1 truncate">{name ?? c.defaultReciter}</span>
          <span className="shrink-0 text-xs font-semibold text-[var(--accent)]">{c.changeReciter}</span>
        </button>
      )}
      {open && (
        <ReciterSheet
          open={open}
          onOpenChange={setOpen}
          selectedSlug={active}
          onSelect={(slug) => {
            setReciterSlug(slug);
            useAudioStore.getState().setReciter(slug);
            // Rebuild the collection queue (not just one surah) with the new voice.
            audio.restart();
          }}
        />
      )}
    </>
  );
}
