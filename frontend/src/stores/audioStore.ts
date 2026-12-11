import { create } from 'zustand';
import type { RepeatLoop } from '@/lib/audio/repeat';

export const PLAYBACK_RATE_KEY = 'qp-player-rate';
export const PLAYBACK_RATES = [0.5, 0.75, 1, 1.25, 1.5, 2] as const;

export interface AudioAyahRef {
  ayahId: number;
  surahNumber: number;
  ayahNumber: number;
  url: string;
  duration?: number;
  reciterSlug?: string;
  trackKind?: 'arabic' | 'translation' | 'bismillah';
}

export interface WordTiming {
  position: number;
  startMs: number;
  endMs: number;
}

export interface AudioState {
  reciterSlug: string | null;
  playlist: AudioAyahRef[];
  currentIndex: number;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  playbackRate: number;
  continuous: boolean;
  /** Ayah / range / counted surah repeat; null leaves `continuous` in charge. */
  repeatLoop: RepeatLoop | null;
  repeatDone: number;
  /** Seconds of silence before each repetition. */
  repeatDelay: number;
  /** Seconds buffered of the current file. */
  buffered: number;
  isBuffering: boolean;
  /** Epoch ms when playback should pause (sleep timer). */
  sleepAt: number | null;
  setRepeatLoop: (loop: RepeatLoop | null) => void;
  setRepeatDelay: (seconds: number) => void;
  setBuffered: (seconds: number) => void;
  setBuffering: (v: boolean) => void;
  setSleepAt: (at: number | null) => void;
  lastAyahKey: string | null;
  wordTimingsByAyah: Record<number, WordTiming[]> | null;
  timingsSurahNumber: number | null;
  timingsReciterSlug: string | null;
  /** Transient player message (e.g. offline) — not persisted. */
  playbackNotice: string | null;
  setReciter: (slug: string | null) => void;
  setPlaylist: (list: AudioAyahRef[], startIndex?: number) => void;
  setCurrentIndex: (i: number) => void;
  setPlaying: (v: boolean) => void;
  setCurrentTime: (t: number) => void;
  setDuration: (d: number) => void;
  setPlaybackRate: (r: number) => void;
  setContinuous: (v: boolean) => void;
  setLastAyah: (surah: number, ayah: number) => void;
  setWordTimings: (
    surahNumber: number,
    reciterSlug: string,
    timings: Record<number, WordTiming[]> | null,
  ) => void;
  setPlaybackNotice: (notice: string | null) => void;
  getCurrentAyah: () => AudioAyahRef | null;
  next: () => void;
  prev: () => void;
  reset: () => void;
}

export const useAudioStore = create<AudioState>((set, get) => ({
  reciterSlug: null,
  playlist: [],
  currentIndex: 0,
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  playbackRate: 1,
  continuous: false,
  repeatLoop: null,
  repeatDone: 0,
  repeatDelay: 0,
  buffered: 0,
  isBuffering: false,
  sleepAt: null,
  lastAyahKey: null,
  wordTimingsByAyah: null,
  timingsSurahNumber: null,
  timingsReciterSlug: null,
  playbackNotice: null,
  setReciter: (reciterSlug) => set({ reciterSlug }),
  setPlaylist: (playlist, startIndex = 0) => {
    const idx =
      playlist.length === 0
        ? 0
        : Math.min(Math.max(0, startIndex), playlist.length - 1);
    set({ playlist, currentIndex: idx, playbackNotice: null, repeatDone: 0 });
  },
  setCurrentIndex: (currentIndex) => set({ currentIndex, repeatDone: 0 }),
  setPlaying: (isPlaying) =>
    set((s) => ({
      isPlaying,
      // Clear offline notice when user resumes.
      playbackNotice: isPlaying ? null : s.playbackNotice,
    })),
  setCurrentTime: (currentTime) => set({ currentTime }),
  setDuration: (duration) => set({ duration }),
  setPlaybackRate: (playbackRate) => {
    set({ playbackRate });
    try {
      localStorage.setItem(PLAYBACK_RATE_KEY, String(playbackRate));
    } catch {
      /* storage unavailable */
    }
  },
  setRepeatLoop: (repeatLoop) => set({ repeatLoop, repeatDone: 0 }),
  setRepeatDelay: (repeatDelay) => set({ repeatDelay }),
  setBuffered: (buffered) => set({ buffered }),
  setBuffering: (isBuffering) => set({ isBuffering }),
  setSleepAt: (sleepAt) => set({ sleepAt }),
  setContinuous: (continuous) => set({ continuous }),
  setLastAyah: (surahNumber, ayahNumber) =>
    set({ lastAyahKey: `${surahNumber}:${ayahNumber}` }),
  setWordTimings: (timingsSurahNumber, timingsReciterSlug, wordTimingsByAyah) =>
    set({ timingsSurahNumber, timingsReciterSlug, wordTimingsByAyah }),
  setPlaybackNotice: (playbackNotice) => set({ playbackNotice }),
  getCurrentAyah: () => {
    const { playlist, currentIndex } = get();
    return playlist[currentIndex] ?? null;
  },
  next: () => {
    const { playlist, currentIndex, continuous } = get();
    if (currentIndex < playlist.length - 1) {
      set({ currentIndex: currentIndex + 1, repeatDone: 0 });
    } else if (continuous && playlist.length) {
      set({ currentIndex: 0, repeatDone: 0 });
    } else {
      set({ isPlaying: false });
    }
  },
  prev: () => {
    const { currentIndex } = get();
    if (currentIndex > 0) set({ currentIndex: currentIndex - 1, repeatDone: 0 });
  },
  reset: () =>
    set({
      playlist: [],
      currentIndex: 0,
      isPlaying: false,
      currentTime: 0,
      duration: 0,
      repeatLoop: null,
      repeatDone: 0,
      buffered: 0,
      isBuffering: false,
      sleepAt: null,
      wordTimingsByAyah: null,
      timingsSurahNumber: null,
      timingsReciterSlug: null,
      playbackNotice: null,
    }),
}));
