/**
 * What plays after a track ends. Pure, so the engine's repeat rules are testable
 * without an <audio> element.
 *
 * An "ayah unit" is every consecutive track of one ayah (recitation plus its
 * spoken translation), so repeating an ayah repeats both.
 */

export type RepeatLoop =
  /** Each ayah is played `count` times before moving on. */
  | { mode: 'ayah'; count: number }
  /** Ayahs `from`..`to` of one surah, `count` times, then stop. */
  | { mode: 'range'; surah: number; from: number; to: number; count: number }
  /** The whole queue, `count` times, then stop. */
  | { mode: 'surah'; count: number };

/** `count` value meaning "until the listener stops it". */
export const REPEAT_FOREVER = 0;
export const REPEAT_COUNTS = [REPEAT_FOREVER, 2, 3, 5, 7, 10] as const;
export const REPEAT_DELAYS = [0, 2, 5, 10] as const;

type Track = { surahNumber: number; ayahNumber: number; trackKind?: string };

export type EndedStep =
  | { type: 'play'; index: number; done: number; repeated: boolean }
  | { type: 'stop'; done: number };

const sameAyah = (a: Track, b: Track | undefined) =>
  Boolean(b) &&
  a.surahNumber === b!.surahNumber &&
  a.ayahNumber === b!.ayahNumber &&
  (a.trackKind === 'bismillah') === (b!.trackKind === 'bismillah');

export function nextAfterEnded(state: {
  playlist: readonly Track[];
  index: number;
  continuous: boolean;
  loop: RepeatLoop | null;
  /** Completed repetitions of the current loop unit. */
  done: number;
}): EndedStep {
  const { playlist, index, continuous, loop, done } = state;
  const current = playlist[index];
  if (!current) return { type: 'stop', done: 0 };

  const another = (count: number) => count === REPEAT_FOREVER || done + 1 < count;
  const atEnd = index >= playlist.length - 1;
  const unitEnds = !sameAyah(current, playlist[index + 1]);
  const advance = (kept: number): EndedStep => {
    if (!atEnd) return { type: 'play', index: index + 1, done: kept, repeated: false };
    if (continuous) return { type: 'play', index: 0, done: kept, repeated: true };
    return { type: 'stop', done: 0 };
  };

  if (loop?.mode === 'ayah' && current.trackKind !== 'bismillah') {
    if (!unitEnds) return advance(done);
    if (another(loop.count)) {
      let start = index;
      while (start > 0 && sameAyah(current, playlist[start - 1])) start -= 1;
      return { type: 'play', index: start, done: done + 1, repeated: true };
    }
    return advance(0);
  }

  if (loop?.mode === 'range' && current.surahNumber === loop.surah) {
    const closesRange = unitEnds && current.ayahNumber === loop.to;
    if (!closesRange) return advance(done);
    const start = playlist.findIndex(
      (t) => t.surahNumber === loop.surah && t.ayahNumber === loop.from && t.trackKind !== 'bismillah',
    );
    if (start >= 0 && another(loop.count)) return { type: 'play', index: start, done: done + 1, repeated: true };
    return { type: 'stop', done: 0 };
  }

  if (loop?.mode === 'surah' && atEnd) {
    if (another(loop.count)) return { type: 'play', index: 0, done: done + 1, repeated: true };
    return { type: 'stop', done: 0 };
  }

  return advance(done);
}
