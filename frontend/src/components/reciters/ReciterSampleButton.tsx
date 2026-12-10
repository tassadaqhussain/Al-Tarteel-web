'use client';
import { useUi } from '@/components/i18n/LocaleProvider';

import { useState } from 'react';
import { Loader2, Pause, Play } from 'lucide-react';
import { useAudioStore } from '@/stores/audioStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { startSurahPlayback } from '@/lib/audio/playback';
import { trackSelectContent } from '@/lib/analytics';

interface Props {
  audioSlug: string;
  reciterName: string;
  surahNumber?: number;
  label?: string;
}

export function ReciterSampleButton({
  audioSlug,
  reciterName,
  surahNumber = 1,
  label,
}: Props) {
  const ui = useUi();
  const currentReciterSlug = useAudioStore((s) => s.reciterSlug);
  const isPlaying = useAudioStore((s) => s.isPlaying);
  const setPlaying = useAudioStore((s) => s.setPlaying);
  const setReciter = useAudioStore((s) => s.setReciter);
  const setReciterSlug = useSettingsStore((s) => s.setReciterSlug);
  const [loading, setLoading] = useState(false);

  const isActive = currentReciterSlug === audioSlug && isPlaying;

  const handleClick = async () => {
    trackSelectContent('reciter', audioSlug, reciterName);
    if (currentReciterSlug === audioSlug) {
      setPlaying(!isPlaying);
      return;
    }
    setLoading(true);
    try {
      setReciter(audioSlug);
      setReciterSlug(audioSlug);
      await startSurahPlayback({ surahNumber, startAyah: 1, playing: true });
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={() => void handleClick()}
      disabled={loading}
      className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-brand-contrast shadow-sm transition hover:opacity-90 disabled:opacity-60"
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
      ) : isActive ? (
        <Pause className="h-4 w-4 fill-current" aria-hidden />
      ) : (
        <Play className="h-4 w-4 fill-current" aria-hidden />
      )}
      <span>{isActive ? ui.reciters.pauseRecitation : (label ?? ui.reciters.playSample)}</span>
    </button>
  );
}
