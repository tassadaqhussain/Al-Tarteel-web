'use client';

import { useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { useUi } from '@/components/i18n/LocaleProvider';
import { useReaderCopy } from '@/components/i18n/useReaderCopy';
import { startSurahPlayback } from '@/lib/audio/playback';
import { useAudioStore } from '@/stores/audioStore';

export function ListenSurahButton({ surahNumber }: { surahNumber: number }) {
  const ui = useUi();
  const copy = useReaderCopy().chapterControls;
  const loaded = useAudioStore((s) => s.playlist[s.currentIndex]?.surahNumber === surahNumber);
  const playing = useAudioStore((s) => s.isPlaying) && loaded;
  const [error, setError] = useState<string | null>(null);

  const listen = async () => {
    if (loaded) {
      useAudioStore.setState((s) => ({ isPlaying: !s.isPlaying }));
      return;
    }
    setError(null);
    try {
      await startSurahPlayback({ surahNumber, startAyah: 1 });
    } catch (e) {
      setError(e instanceof Error ? e.message : copy.audioLoadError);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => void listen()}
        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[rgb(var(--qr-primary))] px-4 text-sm font-semibold text-white transition hover:opacity-90 dark:text-[#081e1f]"
      >
        {playing ? <Pause className="h-4 w-4 fill-current" aria-hidden /> : <Play className="h-4 w-4 fill-current" aria-hidden />}
        {playing ? copy.pause : ui.readerWorkspace.listenSurah}
      </button>
      {error && (
        <p role="status" className="w-full text-sm text-ink-muted">
          {error}
        </p>
      )}
    </>
  );
}
