'use client';

import { useCallback } from 'react';
import { startCollectionPlayback, type CollectionPart } from '@/lib/audio/playback';
import { useAudioStore } from '@/stores/audioStore';
import { useCollectionView, type CollectionRepeat } from '@/stores/collectionStore';
import { useCollection, type CollectionSectionLite } from './CollectionProvider';

/**
 * Collection playback on top of the single global audio element: play all,
 * play a surah, play an ayah. Repeat modes map onto looping queues:
 * ayah = loop one verse, surah = loop that surah, collection = loop everything.
 */
export function useCollectionAudio() {
  const { sections } = useCollection();
  const repeat = useCollectionView((s) => s.repeat);
  const current = useAudioStore((s) => (s.playlist.length ? s.playlist[s.currentIndex] : null));
  const isPlaying = useAudioStore((s) => s.isPlaying);

  const allParts: CollectionPart[] = sections.map((s) => ({ surah: s.surah, from: s.from, to: s.to }));

  const run = useCallback(async (opts: Parameters<typeof startCollectionPlayback>[0]) => {
    try {
      const ok = await startCollectionPlayback(opts);
      if (!ok) useAudioStore.getState().setPlaybackNotice('Audio is not available right now.');
      return ok;
    } catch (error) {
      useAudioStore.getState().setPlaybackNotice(error instanceof Error ? error.message : 'Audio failed to start.');
      return false;
    }
  }, []);

  /** Core: start (or restart) a queue for a surah/ayah under a given repeat mode. */
  const start = useCallback(
    (s: CollectionSectionLite | null, ayah: number | undefined, mode: CollectionRepeat) => {
      if (!s) return run({ parts: allParts, loop: mode === 'collection' });
      if (mode === 'ayah' && ayah) return run({ parts: [{ surah: s.surah, from: ayah, to: ayah }], loop: true });
      if (mode === 'surah') {
        return run({ parts: [{ surah: s.surah, from: s.from, to: s.to }], startSurah: s.surah, startAyah: ayah, loop: true });
      }
      return run({ parts: allParts, startSurah: s.surah, startAyah: ayah, loop: mode === 'collection' });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [run, sections],
  );

  const togglePlaying = (surah: number, ayah?: number) => {
    const st = useAudioStore.getState();
    const cur = st.playlist[st.currentIndex];
    if (!cur || cur.surahNumber !== surah) return false;
    if (ayah != null && cur.ayahNumber !== ayah) return false;
    st.setPlaying(!st.isPlaying);
    return true;
  };

  const playAll = useCallback(() => start(null, undefined, repeat), [start, repeat]);

  const playSection = useCallback(
    (s: CollectionSectionLite) => {
      if (togglePlaying(s.surah)) return;
      return start(s, undefined, repeat);
    },
    [start, repeat],
  );

  const playAyah = useCallback(
    (s: CollectionSectionLite, ayah: number) => {
      if (togglePlaying(s.surah, ayah)) return;
      return start(s, ayah, repeat);
    },
    [start, repeat],
  );

  /** Change repeat mode; if audio from this collection is active, rebuild its queue. */
  const changeRepeat = useCallback(
    (mode: CollectionRepeat) => {
      useCollectionView.getState().setRepeat(mode);
      const st = useAudioStore.getState();
      const cur = st.playlist[st.currentIndex];
      const section = cur ? sections.find((x) => x.surah === cur.surahNumber) : undefined;
      if (cur && section && st.playlist.length) void start(section, cur.ayahNumber || undefined, mode);
    },
    [sections, start],
  );

  return { playAll, playSection, playAyah, changeRepeat, run, current, isPlaying, repeat, allParts };
}
