'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAudioStore } from '@/stores/audioStore';
import { useAskAiStore } from '@/stores/askAiStore';
import { useBookmarksStore } from '@/stores/bookmarksStore';
import { useReciterPicker } from '@/hooks/useReciterPicker';
import { useRequireAuth } from '@/components/auth/AuthProvider';
import { useUi } from '@/components/i18n/LocaleProvider';
import { quranApi, usersApi } from '@/lib/api';
import { getAyahPath, getSurahMeta, getSurahPath } from '@/lib/surah-meta';
import { getSurahAyahCount } from '@/lib/surah-pagination';
import { fmt } from '@/lib/i18n/format';

const VOLUME_KEY = 'qp-player-volume';
const SKIP_SECONDS = 2;

export function formatTime(seconds: number) {
  const s = Math.max(0, seconds);
  return `${Math.floor(s / 60)}:${Math.floor(s % 60).toString().padStart(2, '0')}`;
}

function audioEl(): HTMLAudioElement | null {
  return typeof document === 'undefined' ? null : document.querySelector('audio[data-qp-audio]');
}

/**
 * Everything the player views read and do, derived from the one audio store.
 * Called once, by GlobalAudioPlayer, so the views never keep their own copy.
 */
export function usePlayer() {
  const ui = useUi();
  const au = ui.audio;
  const pl = ui.journey.player;
  const state = useAudioStore();
  const {
    playlist,
    currentIndex,
    isPlaying,
    currentTime,
    duration,
    buffered,
    setPlaying,
    setCurrentIndex,
    next,
    prev,
  } = state;
  const current = playlist[currentIndex] ?? null;
  const reciter = useReciterPicker();
  const requireAuth = useRequireAuth();

  const surahNumber = current?.surahNumber ?? 1;
  const surah = getSurahMeta(surahNumber);
  const isBismillah = current?.trackKind === 'bismillah';
  const ayahNumber = current && !isBismillah ? current.ayahNumber : null;
  const totalAyahs = getSurahAyahCount(surahNumber);
  const ayahLabel = isBismillah
    ? au.bismillah
    : ayahNumber != null
      ? `${current?.trackKind === 'translation' ? au.translationPrefix : ''}${fmt(pl.ayahOfTotal, { current: ayahNumber, total: totalAyahs })}`
      : '';

  const [volume, setVolume] = useState(1);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(VOLUME_KEY);
      const saved = Number(raw);
      if (raw === null || !Number.isFinite(saved)) return;
      const value = Math.min(1, Math.max(0, saved));
      setVolume(value);
      const el = audioEl();
      if (el) el.volume = value;
    } catch {
      /* storage unavailable */
    }
  }, []);

  const changeVolume = useCallback((value: number) => {
    setVolume(value);
    const el = audioEl();
    if (el) el.volume = value;
    try {
      localStorage.setItem(VOLUME_KEY, String(value));
    } catch {
      /* ignore */
    }
  }, []);

  const seek = useCallback((seconds: number) => {
    const el = audioEl();
    if (!el || !Number.isFinite(el.duration)) return;
    el.currentTime = Math.min(el.duration, Math.max(0, seconds));
    useAudioStore.getState().setCurrentTime(el.currentTime);
  }, []);

  const jumpTo = useCallback(
    (index: number) => {
      setCurrentIndex(index);
      setPlaying(true);
    },
    [setCurrentIndex, setPlaying],
  );

  // ── Bookmark the current ayah (same flow as the reader's ayah toolbar) ──
  const bookmark = useBookmarksStore((s) =>
    s.bookmarks.find((b) => b.surahNumber === surahNumber && b.ayahNumber === ayahNumber),
  );
  const [message, setMessage] = useState<string | null>(null);
  const messageTimer = useRef<number | null>(null);
  const announce = useCallback((text: string) => {
    setMessage(text);
    if (messageTimer.current != null) window.clearTimeout(messageTimer.current);
    messageTimer.current = window.setTimeout(() => setMessage(null), 2500);
  }, []);
  useEffect(
    () => () => {
      if (messageTimer.current != null) window.clearTimeout(messageTimer.current);
    },
    [],
  );

  const toggleBookmark = () => {
    if (ayahNumber == null) return;
    const verse = ayahNumber;
    requireAuth(
      async () => {
        const store = useBookmarksStore.getState();
        if (bookmark) {
          store.remove(bookmark.ayahId);
          await usersApi.removeBookmark(bookmark.ayahId).catch(() => null);
          return;
        }
        try {
          const ayah = await quranApi.ayah(surahNumber, verse);
          store.add({
            ayahId: ayah.id,
            surahNumber,
            surahName: surah.nameSimple,
            ayahNumber: verse,
            textUthmani: ayah.textUthmani,
            note: '',
            color: 'gold',
          });
          await usersApi.addBookmark(ayah.id).catch((error) => {
            useBookmarksStore.getState().remove(ayah.id);
            throw error;
          });
          announce(pl.bookmarked);
        } catch {
          announce(pl.bookmarkFailed);
        }
      },
      { key: `bookmark:${surahNumber}:${verse}` },
    );
  };

  const share = async () => {
    const path = ayahNumber != null ? getAyahPath(surahNumber, ayahNumber) : getSurahPath(surahNumber);
    const url = new URL(path, window.location.origin).toString();
    const title = ayahNumber != null ? `${surah.nameSimple} ${surahNumber}:${ayahNumber}` : surah.nameSimple;
    try {
      if (navigator.share) await navigator.share({ title, url });
      else {
        await navigator.clipboard.writeText(url);
        announce(pl.linkCopied);
      }
    } catch {
      /* share sheet dismissed */
    }
  };

  const askAi = () => {
    if (!current) return;
    useAskAiStore.getState().openWithPrompt(
      fmt(au.explainPrompt, { name: surah.nameSimple, ref: `${surahNumber}:${current.ayahNumber}` }),
      { autoAsk: false },
    );
  };

  const reciterName = reciter.activeReciterInfo?.name ?? reciter.activeReciterName ?? au.reciter;
  const reciterStyle = reciter.activeReciterInfo?.style ?? null;

  // ── Lock screen / hardware media keys ──
  const trackTitle = ayahLabel ? `${surah.nameSimple} · ${ayahLabel}` : surah.nameSimple;
  useEffect(() => {
    if (!current || !('mediaSession' in navigator) || typeof MediaMetadata === 'undefined') return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: trackTitle,
      artist: reciterName,
      album: 'QuranPilot',
      artwork: [
        { src: '/images/icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/images/icon-512.png', sizes: '512x512', type: 'image/png' },
      ],
    });
  }, [current, trackTitle, reciterName]);

  useEffect(() => {
    if (!('mediaSession' in navigator)) return;
    navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';
  }, [isPlaying]);

  useEffect(() => {
    if (!('mediaSession' in navigator)) return;
    const handlers: [MediaSessionAction, MediaSessionActionHandler][] = [
      ['play', () => setPlaying(true)],
      ['pause', () => setPlaying(false)],
      ['previoustrack', () => prev()],
      ['nexttrack', () => next()],
      ['seekbackward', (d) => seek((audioEl()?.currentTime ?? 0) - (d.seekOffset ?? SKIP_SECONDS))],
      ['seekforward', (d) => seek((audioEl()?.currentTime ?? 0) + (d.seekOffset ?? SKIP_SECONDS))],
      ['seekto', (d) => d.seekTime != null && seek(d.seekTime)],
    ];
    const set = (action: MediaSessionAction, handler: MediaSessionActionHandler | null) => {
      try {
        navigator.mediaSession.setActionHandler(action, handler);
      } catch {
        /* action not supported by this browser */
      }
    };
    handlers.forEach(([action, handler]) => set(action, handler));
    return () => {
      handlers.forEach(([action]) => set(action, null));
      navigator.mediaSession.metadata = null;
      navigator.mediaSession.playbackState = 'none';
    };
  }, [setPlaying, prev, next, seek]);

  const progress = useMemo(
    () => ({
      time: currentTime,
      duration: Number.isFinite(duration) && duration > 0 ? duration : 0,
      playedPct: duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0,
      bufferedPct: duration > 0 ? Math.min(100, (buffered / duration) * 100) : 0,
    }),
    [currentTime, duration, buffered],
  );

  return {
    ...state,
    ui,
    au,
    pl,
    current,
    surah,
    surahNumber,
    ayahNumber,
    totalAyahs,
    ayahLabel,
    reciter,
    reciterName,
    reciterStyle,
    progress,
    volume,
    changeVolume,
    seek,
    jumpTo,
    bookmark,
    toggleBookmark,
    share,
    askAi,
    message,
  };
}

export type Player = ReturnType<typeof usePlayer>;
