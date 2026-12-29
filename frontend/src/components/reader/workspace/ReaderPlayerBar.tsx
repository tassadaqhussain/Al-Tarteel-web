'use client';

import { useState } from 'react';
import { ChevronDown, Pause, Play, SkipBack, SkipForward } from 'lucide-react';
import { useReaderCopy } from '@/components/i18n/useReaderCopy';
import { useUi } from '@/components/i18n/LocaleProvider';
import { ReciterSheet } from '@/components/reader/ReciterSheet';
import { useMounted } from '@/components/journey/useJourney';
import { startSurahPlayback } from '@/lib/audio/playback';
import { getSurahAyahCount } from '@/lib/surah-pagination';
import { useAudioStore } from '@/stores/audioStore';
import { useSettingsStore, type FontSize } from '@/stores/settingsStore';
import { getReciterBySlug, RECITERS_DIRECTORY } from '@/lib/reciters-data';

const SIZES: FontSize[] = ['sm', 'md', 'lg', 'xl'];
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const round = 'flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink-2 hover:bg-surface-2 hover:text-[var(--accent)] disabled:opacity-40';

/** Surah playback and Arabic text size, above the verses. Drives the same store as the player. */
export function ReaderPlayerBar({ surahNumber, surahName }: { surahNumber: number; surahName: string }) {
  const ui = useUi();
  const copy = useReaderCopy();
  const mounted = useMounted();
  const track = useAudioStore((s) => s.playlist[s.currentIndex]);
  const loaded = mounted && track?.surahNumber === surahNumber;
  const playing = useAudioStore((s) => s.isPlaying) && loaded;
  const time = useAudioStore((s) => s.currentTime);
  const duration = useAudioStore((s) => s.duration);
  const audioReciter = useAudioStore((s) => s.reciterSlug);
  const savedReciter = useSettingsStore((s) => s.reciterSlug);
  const size = useSettingsStore((s) => s.fontSize);
  const setSize = useSettingsStore((s) => s.setFontSize);
  const [sheet, setSheet] = useState(false);
  const [error, setError] = useState('');

  const slug = mounted ? (audioReciter ?? savedReciter) : null;
  const reciter = slug ? (RECITERS_DIRECTORY.find((r) => r.audioSlug === slug) ?? getReciterBySlug(slug)) : null;
  const ayah = loaded ? track!.ayahNumber : 1;

  const play = async (startAyah: number) => {
    setError('');
    try {
      await startSurahPlayback({ surahNumber, startAyah, playing: true });
    } catch (e) {
      setError(e instanceof Error ? e.message : copy.chapterControls.audioLoadError);
    }
  };
  const toggle = () => (loaded ? useAudioStore.setState((s) => ({ isPlaying: !s.isPlaying })) : void play(1));
  const step = (by: number) => void play(Math.min(getSurahAyahCount(surahNumber), Math.max(1, ayah + by)));
  const at = SIZES.indexOf(mounted ? size : 'md');

  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 border-b border-line px-2 py-1.5">
      <button type="button" onClick={toggle} aria-label={playing ? copy.chapterControls.pause : ui.readerWorkspace.listenSurah} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-contrast)]">
        {playing ? <Pause className="h-5 w-5 fill-current" aria-hidden /> : <Play className="h-5 w-5 translate-x-px fill-current" aria-hidden />}
      </button>
      <button type="button" onClick={() => step(-1)} disabled={!loaded || ayah <= 1} aria-label={ui.common.previous} className={round}>
        <SkipBack className="h-4 w-4 fill-current rtl:-scale-x-100" aria-hidden />
      </button>
      <button type="button" onClick={() => step(1)} disabled={!loaded || ayah >= getSurahAyahCount(surahNumber)} aria-label={ui.common.next} className={round}>
        <SkipForward className="h-4 w-4 fill-current rtl:-scale-x-100" aria-hidden />
      </button>
      <button type="button" onClick={() => setSheet(true)} aria-haspopup="dialog" className="flex min-h-11 min-w-0 items-center gap-1.5 rounded-lg px-2 text-start hover:bg-surface-2">
        <span className="min-w-0 leading-tight">
          <span className="block truncate text-[13px] font-semibold text-ink">{surahName} <bdi dir="ltr">({surahNumber}:{ayah})</bdi></span>
          <span className="block truncate text-xs text-ink-muted">{reciter?.name ?? ui.chrome.reciters}</span>
        </span>
        <ChevronDown className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden />
      </button>
      <div className="order-last flex w-full items-center gap-2 sm:order-none sm:w-auto sm:min-w-[8rem] sm:flex-1">
        <span className="shrink-0 text-xs tabular-nums text-ink-muted" dir="ltr">
          {clock(loaded ? time : 0)} / {clock(loaded ? duration : 0)}
        </span>
        <span aria-hidden className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-3">
          <span className="block h-full bg-[var(--accent)]" style={{ width: `${loaded && duration ? Math.min(100, (time / duration) * 100) : 0}%` }} />
        </span>
      </div>
      <div className="ms-auto hidden items-center sm:flex" dir="ltr">
        <button type="button" onClick={() => setSize(SIZES[at - 1])} disabled={at <= 0} aria-label={`${copy.toolbar.readerSettings}: A−`} className={`${round} font-serif text-sm`}>A−</button>
        <button type="button" onClick={() => setSize(SIZES[at + 1])} disabled={at >= SIZES.length - 1} aria-label={`${copy.toolbar.readerSettings}: A+`} className={`${round} font-serif text-lg`}>A+</button>
      </div>
      {error && <p role="status" className="w-full px-1 text-xs text-ink-muted">{error}</p>}
      <ReciterSheet
        open={sheet}
        onOpenChange={setSheet}
        selectedSlug={slug}
        onSelect={(next) => {
          useAudioStore.getState().setReciter(next);
          useSettingsStore.getState().setReciterSlug(next);
          setSheet(false);
          if (loaded) void play(ayah);
        }}
      />
    </div>
  );
}
