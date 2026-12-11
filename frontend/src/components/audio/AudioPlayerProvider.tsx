'use client';
import { useUi } from '@/components/i18n/LocaleProvider';

import { useRef, useCallback, useEffect } from 'react';
import { useAudioStore, PLAYBACK_RATE_KEY, PLAYBACK_RATES, type AudioAyahRef } from '@/stores/audioStore';
import { nextAfterEnded } from '@/lib/audio/repeat';
import {
  AUDIO_KEEP_AHEAD,
  makeAudioCacheKey,
  temporaryAudioCache,
} from '@/lib/audio/TemporaryAudioCache';

import { createPlayRequest } from '@/lib/audio/play-request';
import { trackAudioEvent } from '@/lib/analytics';


function resolveReciterSlug(): string {
  return useAudioStore.getState().reciterSlug || 'default';
}

function cachePartsFor(item: AudioAyahRef) {
  return {
    reciterSlug: item.reciterSlug || resolveReciterSlug(),
    surahNumber: item.surahNumber,
    ayahNumber: item.ayahNumber,
    audioType: item.trackKind === 'translation' ? 'translation' as const : 'arabic' as const,
  };
}

function trackKey(item: AudioAyahRef) {
  return `${item.ayahId}:${item.trackKind ?? 'arabic'}:${item.url}`;
}

function cacheKeyFor(item: AudioAyahRef): string {
  return makeAudioCacheKey(cachePartsFor(item));
}

export function AudioPlayerProvider({ children }: { children: React.ReactNode }) {
  const audioUi = useUi().audio;
  const noticeRef = useRef(audioUi);
  noticeRef.current = audioUi;
  const playRequest = useRef(createPlayRequest());
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const lastSurahRef = useRef<number | null>(null);
  const loadedTrackRef = useRef<string | null>(null);
  /** Pending "pause between repetitions" timer. */
  const repeatTimer = useRef<number | null>(null);

  const {
    playlist,
    currentIndex,
    isPlaying,
    setPlaying,
    setCurrentTime,
    setDuration,
    playbackRate,
    next,
    setLastAyah,
    setPlaybackNotice,
  } = useAudioStore();

  const current = playlist[currentIndex] ?? null;

  const preloadAhead = useCallback((fromIndex: number) => {
    const list = useAudioStore.getState().playlist;
    const item = list[fromIndex];
    if (!item) return;

    temporaryAudioCache.releaseOutsideWindow(item.surahNumber, item.ayahNumber);

    for (let offset = 0; offset <= AUDIO_KEEP_AHEAD; offset += 1) {
      const target = list[fromIndex + offset];
      if (!target?.url) continue;
      void temporaryAudioCache.preload(cachePartsFor(target), target.url);
    }
  }, []);

  const load = useCallback(
    (item: AudioAyahRef | null) => {
      const el = audioRef.current;
      if (!el) return;
      if (!item?.url) {
        el.removeAttribute('src');
        loadedTrackRef.current = null;
        setCurrentTime(0);
        setDuration(0);
        useAudioStore.getState().setBuffered(0);
        return;
      }

      // Same track already loaded — do not reset src (avoids restart on rate-only updates).
      if (loadedTrackRef.current === trackKey(item) && el.getAttribute('src')) {
        el.playbackRate = playbackRate;
        setLastAyah(item.surahNumber, item.ayahNumber);
        return;
      }

      const cached = temporaryAudioCache.getObjectUrl(cacheKeyFor(item));
      const src = cached || item.url;

      setCurrentTime(0);
      setDuration(item.duration ?? 0);
      useAudioStore.getState().setBuffered(0);
      el.src = src;
      loadedTrackRef.current = trackKey(item);
      el.playbackRate = playbackRate;
      setLastAyah(item.surahNumber, item.ayahNumber);
    },
    [playbackRate, setCurrentTime, setDuration, setLastAyah]
  );

  // Surah / playlist lifecycle
  useEffect(() => {
    const surah = playlist[0]?.surahNumber ?? null;
    const prev = lastSurahRef.current;
    if (prev != null && surah != null && prev !== surah) {
      temporaryAudioCache.cancelPending();
      temporaryAudioCache.clearSurah(prev);
      loadedTrackRef.current = null;
    }
    if (playlist.length === 0) {
      temporaryAudioCache.clearSession();
      lastSurahRef.current = null;
      loadedTrackRef.current = null;
      return;
    }
    lastSurahRef.current = surah;
  }, [playlist]);

  useEffect(() => {
    load(current);
    if (current) preloadAhead(currentIndex);
  }, [current?.ayahId, current?.url, current?.trackKind, currentIndex, load, preloadAhead, current]);

  // Warm current ayah into cache (does not swap mid-play; next advance benefits).
  useEffect(() => {
    if (!current?.url) return;
    void temporaryAudioCache.preload(cachePartsFor(current), current.url);
    preloadAhead(currentIndex);
  }, [current?.ayahId, current?.url, currentIndex, preloadAhead, current]);

  const play = useCallback(() => {
    const el = audioRef.current;
    if (!el) return;
    if (el.error) el.load();
    playRequest.current.play(el, () => {
      setPlaying(false);
      setPlaybackNotice(noticeRef.current.startFailed);
    });
    trackAudioEvent('play', {
      surahNumber: current?.surahNumber,
      ayahNumber: current?.ayahNumber,
      reciterSlug: current?.reciterSlug,
      trackKind: current?.trackKind,
    });
  }, [setPlaying, setPlaybackNotice, current]);

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    if (isPlaying) play();
    else {
      playRequest.current.cancel();
      el.pause();
    }
    return () => playRequest.current.cancel();
  }, [isPlaying, current?.ayahId, current?.url, current?.trackKind, play]);

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    // defaultPlaybackRate survives the src change between ayahs.
    el.defaultPlaybackRate = playbackRate;
    el.playbackRate = playbackRate;
  }, [playbackRate]);

  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem(PLAYBACK_RATE_KEY));
      if ((PLAYBACK_RATES as readonly number[]).includes(saved)) useAudioStore.setState({ playbackRate: saved });
    } catch {
      /* storage unavailable */
    }
  }, []);

  // Pausing, skipping or closing cancels a repetition that is still waiting.
  useEffect(
    () => () => {
      if (repeatTimer.current != null) window.clearTimeout(repeatTimer.current);
      repeatTimer.current = null;
    },
    [isPlaying, currentIndex, playlist],
  );

  const sleepAt = useAudioStore((s) => s.sleepAt);
  useEffect(() => {
    if (sleepAt == null) return;
    const timer = window.setTimeout(() => {
      useAudioStore.getState().setSleepAt(null);
      setPlaying(false);
    }, Math.max(0, sleepAt - Date.now()));
    return () => window.clearTimeout(timer);
  }, [sleepAt, setPlaying]);

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;

    const onTimeUpdate = () => setCurrentTime(el.currentTime);
    const onDurationChange = () => setDuration(Number.isFinite(el.duration) ? el.duration : 0);

    const onEnded = () => {
      const state = useAudioStore.getState();
      if (!state.isPlaying) return;
      const { playlist: list, currentIndex: idx } = state;
      const step = nextAfterEnded({
        playlist: list,
        index: idx,
        continuous: state.continuous,
        loop: state.repeatLoop,
        done: state.repeatDone,
      });

      if (step.type === 'stop') {
        const surah = list[0]?.surahNumber;
        useAudioStore.setState({ repeatDone: step.done });
        setPlaying(false);
        trackAudioEvent('complete', { surahNumber: surah });
        if (surah != null) temporaryAudioCache.clearSurah(surah);
        else temporaryAudioCache.clearSession();
        return;
      }

      const upcoming = list[step.index];
      if (!upcoming) return;
      if (!step.repeated) {
        const online = typeof navigator === 'undefined' ? true : navigator.onLine;
        if (!temporaryAudioCache.has(cacheKeyFor(upcoming)) && !online) {
          setPlaying(false);
          setPlaybackNotice(noticeRef.current.offline);
          return;
        }
      }

      const go = () => {
        repeatTimer.current = null;
        useAudioStore.setState({ currentIndex: step.index, repeatDone: step.done });
        // A repeat of the same file keeps its src, so rewind it by hand.
        if (step.index === idx) el.currentTime = 0;
        else load(upcoming);
        play();
      };

      if (step.repeated && state.repeatDelay > 0) {
        repeatTimer.current = window.setTimeout(go, state.repeatDelay * 1000);
        return;
      }
      go();
    };

    const onProgress = () => {
      const { buffered } = el;
      useAudioStore.getState().setBuffered(buffered.length ? buffered.end(buffered.length - 1) : 0);
    };
    const onWaiting = () => useAudioStore.getState().setBuffering(true);
    const onReady = () => useAudioStore.getState().setBuffering(false);

    const onError = () => {
      if (!el.error) return;
      onReady();
      const online = typeof navigator === 'undefined' ? true : navigator.onLine;
      setCurrentTime(0);
      setDuration(0);
      setPlaying(false);
      setPlaybackNotice(online ? noticeRef.current.loadFailed : noticeRef.current.offline);
    };

    el.addEventListener('timeupdate', onTimeUpdate);
    el.addEventListener('durationchange', onDurationChange);
    el.addEventListener('loadedmetadata', onDurationChange);
    el.addEventListener('ended', onEnded);
    el.addEventListener('error', onError);
    el.addEventListener('progress', onProgress);
    el.addEventListener('waiting', onWaiting);
    for (const name of ['playing', 'canplay', 'pause', 'emptied']) el.addEventListener(name, onReady);
    return () => {
      el.removeEventListener('progress', onProgress);
      el.removeEventListener('waiting', onWaiting);
      for (const name of ['playing', 'canplay', 'pause', 'emptied']) el.removeEventListener(name, onReady);
      el.removeEventListener('timeupdate', onTimeUpdate);
      el.removeEventListener('durationchange', onDurationChange);
      el.removeEventListener('loadedmetadata', onDurationChange);
      el.removeEventListener('ended', onEnded);
      el.removeEventListener('error', onError);
    };
  }, [next, load, play, setCurrentTime, setDuration, setPlaying, setPlaybackNotice]);

  useEffect(() => {
    const clear = () => temporaryAudioCache.clearSession();
    window.addEventListener('pagehide', clear);
    window.addEventListener('beforeunload', clear);
    return () => {
      window.removeEventListener('pagehide', clear);
      window.removeEventListener('beforeunload', clear);
      temporaryAudioCache.clearSession();
    };
  }, []);

  useEffect(() => {
    const onOnline = () => {
      const { playbackNotice, playlist: list, currentIndex: idx } = useAudioStore.getState();
      if (playbackNotice) setPlaybackNotice(null);
      if (list[idx]) preloadAhead(idx);
    };
    window.addEventListener('online', onOnline);
    return () => window.removeEventListener('online', onOnline);
  }, [preloadAhead, setPlaybackNotice]);

  return (
    <>
      <audio ref={audioRef} data-qp-audio="" preload="auto" className="hidden" />
      {children}
    </>
  );
}
