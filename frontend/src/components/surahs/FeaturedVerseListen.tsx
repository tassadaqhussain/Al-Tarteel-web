'use client';

import { Headphones } from 'lucide-react';
import { useUi } from '@/components/i18n/LocaleProvider';
import { startSurahPlayback } from '@/lib/audio/playback';

export function FeaturedVerseListen({ surah, ayah }: { surah: number; ayah: number }) {
  const p = useUi().surahsPage;
  return (
    <button
      type="button"
      onClick={() => void startSurahPlayback({ surahNumber: surah, startAyah: ayah, verseOnly: true, playing: true })}
      className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[rgb(var(--c-gold))] bg-surface px-4 text-sm font-semibold text-ink transition hover:bg-surface-2"
    >
      <Headphones className="h-4 w-4 text-[var(--accent)]" aria-hidden />
      {p.listen}
    </button>
  );
}
