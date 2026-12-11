'use client';

import { useMemo } from 'react';
import { startCollectionPlayback, type CollectionPart } from '@/lib/audio/playback';
import { useAudioStore, type AudioState } from '@/stores/audioStore';
import { useCollectionView, type CollectionRepeat } from '@/stores/collectionStore';
import { useCollection, type CollectionSectionLite } from './CollectionProvider';

type Options = Parameters<typeof startCollectionPlayback>[0];

const currentTrack = (s: AudioState) => s.playlist[s.currentIndex] ?? null;

const audioElement = () => document.querySelector<HTMLAudioElement>('audio[data-qp-audio]');

/** True when the loaded queue spans every section, i.e. it is "all Surahs". */
const isWholeQueue = (s: AudioState, sections: CollectionSectionLite[]) =>
  sections.every((x) => s.playlist.some((t) => t.surahNumber === x.surah && t.ayahNumber === x.to)) &&
  s.playlist.every((t) => sections.some((x) => x.surah === t.surahNumber));

async function run(opts: Options, errorText: string) {
  // WebKit only lets an element play later if it was touched during the tap,
  // and the queue is fetched before play() can be called.
  const el = audioElement();
  if (el && !el.getAttribute('src')) el.load();
  try {
    const ok = await startCollectionPlayback(opts);
    if (!ok) useAudioStore.getState().setPlaybackNotice(errorText);
    return ok;
  } catch (error) {
    useAudioStore.getState().setPlaybackNotice(error instanceof Error ? error.message : errorText);
    return false;
  }
}

/**
 * Collection playback on top of the single global audio element. Returns only
 * actions: it subscribes to nothing, so ayah rows that use it never re-render
 * on audio progress. Repeat maps onto the shared player's own repeat loop.
 */
export function useCollectionAudio(errorText: string) {
  const { sections } = useCollection();

  return useMemo(() => {
    const part = (s: CollectionSectionLite): CollectionPart => ({ surah: s.surah, from: s.from, to: s.to });
    const all = sections.map(part);

    const start = (
      section: CollectionSectionLite | null,
      ayah: number | undefined,
      mode: CollectionRepeat,
      onlySection = false,
      playing = true,
    ) => {
      const count = useCollectionView.getState().repeatCount;
      const single = mode === 'surah' || onlySection;
      return run(
        {
          parts: single && section ? [part(section)] : all,
          startSurah: section?.surah,
          startAyah: ayah,
          playing,
          repeatLoop:
            mode === 'off'
              ? null
              : mode === 'ayah'
                ? { mode: 'ayah', count }
                : { mode: 'surah', count },
        },
        errorText,
      );
    };

    /** Toggle pause/resume when the requested surah (or ayah) is already loaded. */
    const toggle = (surah: number, ayah?: number) => {
      const st = useAudioStore.getState();
      const cur = currentTrack(st);
      if (!cur || cur.surahNumber !== surah) return false;
      if (ayah != null && cur.ayahNumber !== ayah) return false;
      st.setPlaying(!st.isPlaying);
      return true;
    };

    const repeat = () => useCollectionView.getState().repeat;

    /** Same place, new queue; stays paused if it was paused. */
    const rebuild = (mode: CollectionRepeat) => {
      const st = useAudioStore.getState();
      const cur = currentTrack(st);
      const section = cur ? sections.find((x) => x.surah === cur.surahNumber) : undefined;
      if (cur && section) void start(section, cur.ayahNumber || undefined, mode, false, st.isPlaying);
    };

    return {
      /**
       * Every surah in collection order. Resumes if that queue is paused midway,
       * unless `fromStart`. A repeat that would never leave the first surah or
       * ayah is switched off.
       */
      playAll: async (fromStart = false) => {
        const view = useCollectionView.getState();
        if (view.preparing) return;
        const st = useAudioStore.getState();
        if (!fromStart && isWholeQueue(st, sections) && !audioElement()?.ended) {
          st.setPlaying(true);
          return;
        }
        let mode = view.repeat;
        if (mode === 'surah' || (mode === 'ayah' && view.repeatCount === 0)) {
          mode = 'off';
          view.setRepeat(mode);
        }
        view.setPreparing(true);
        try {
          await start(null, undefined, mode);
        } finally {
          useCollectionView.getState().setPreparing(false);
        }
      },
      /** Surah header: this surah only. */
      playSurah: (s: CollectionSectionLite) => {
        if (toggle(s.surah)) return;
        return start(s, undefined, repeat() === 'collection' ? 'surah' : repeat(), true);
      },
      /** Queue entry: from this surah onwards, in collection order. */
      playFrom: (s: CollectionSectionLite) => {
        if (toggle(s.surah)) return;
        return start(s, undefined, repeat());
      },
      playAyah: (s: CollectionSectionLite, ayah: number) => {
        if (toggle(s.surah, ayah)) return;
        return start(s, ayah, repeat());
      },
      repeatAyah: (s: CollectionSectionLite, ayah: number) =>
        run(
          {
            parts: [{ surah: s.surah, from: ayah, to: ayah }],
            startSurah: s.surah,
            startAyah: ayah,
            repeatLoop: { mode: 'ayah', count: useCollectionView.getState().repeatCount },
          },
          errorText,
        ),
      /** Apply a new repeat setting to whatever of this collection is loaded. */
      setRepeat: (mode: CollectionRepeat, count?: number) => {
        const view = useCollectionView.getState();
        view.setRepeat(mode);
        if (count != null) view.setRepeatCount(count);
        rebuild(mode);
      },
      /** Rebuild the queue, e.g. after the reciter changed. */
      restart: () => rebuild(repeat()),
      run: (opts: Options) => run(opts, errorText),
    };
  }, [sections, errorText]);
}

/** Surah number of the loaded track when it belongs to this collection. */
export function useCurrentSurah(): number | null {
  const { sections } = useCollection();
  return useAudioStore((s) => {
    const cur = currentTrack(s);
    return cur && sections.some((x) => x.surah === cur.surahNumber) ? cur.surahNumber : null;
  });
}

/** True while the whole-collection queue is playing (what Play All started). */
export function useAllPlaying(): boolean {
  const { sections } = useCollection();
  return useAudioStore((s) => s.isPlaying && isWholeQueue(s, sections));
}
