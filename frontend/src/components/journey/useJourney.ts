'use client';

import { useEffect, useState } from 'react';
import { useSettingsStore } from '@/stores/settingsStore';
import { useAuthStore } from '@/stores/authStore';
import { useBookmarksStore } from '@/stores/bookmarksStore';
import { useAudioStore } from '@/stores/audioStore';
import { SOFT_DAILY_GOAL, useDailyMotivationStore } from '@/stores/dailyMotivationStore';
import { localDateKey } from '@/lib/daily-motivation/messages';

/** True after the first client effect. Persisted stores hydrate from localStorage, so
 *  anything personal renders a skeleton until then (no server/client mismatch). */
export function useMounted(): boolean {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}

export type StepState = 'completed' | 'in_progress' | 'upcoming' | 'not_started';

/**
 * Real, locally-stored journey data for today. Nothing here is invented: every
 * value comes from the same persisted stores the reader and Tajweed pages write
 * to. A guest with no activity simply gets zeros and "not started" states.
 */
export function useJourneyProgress() {
  const mounted = useMounted();
  const lastRead = useSettingsStore((s) => s.lastRead);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const authStatus = useAuthStore((s) => s.status);
  const goal = useDailyMotivationStore((s) => s.goal);
  const progress = useDailyMotivationStore((s) => s.progress);
  const timezone = useDailyMotivationStore((s) => s.timezone);
  const ensureToday = useDailyMotivationStore((s) => s.ensureToday);
  const bookmarks = useBookmarksStore((s) => s.bookmarks);
  const audioActive = useAudioStore((s) => s.playlist.length > 0);
  const audioPlaying = useAudioStore((s) => s.isPlaying);

  useEffect(() => {
    ensureToday();
  }, [ensureToday]);

  const effectiveGoal = goal ?? SOFT_DAILY_GOAL;
  const fresh = progress.date === localDateKey(timezone);
  const ayahsRead = fresh ? progress.ayahsRead : 0;
  const minutesRead = fresh ? progress.minutesRead : 0;
  const tajweedToday = fresh ? progress.tajweedPracticed : false;
  const target = effectiveGoal.goalValue;
  const current =
    effectiveGoal.goalType === 'read_minutes'
      ? minutesRead
      : effectiveGoal.goalType === 'tajweed_rule'
        ? tajweedToday
          ? 1
          : 0
        : ayahsRead;
  const pct = Math.min(100, Math.round((current / Math.max(1, target)) * 100));

  const todayStr = new Date().toDateString();
  const notesToday = bookmarks.filter(
    (b) => b.note.trim() && new Date(b.createdAt).toDateString() === todayStr,
  ).length;

  return {
    mounted,
    lastRead,
    isAuthenticated,
    authLoading: authStatus === 'loading',
    hasCustomGoal: Boolean(goal),
    goalType: effectiveGoal.goalType,
    target,
    current,
    pct,
    goalMet: current >= target,
    ayahsRead,
    minutesRead,
    tajweedToday,
    notesToday,
    bookmarkCount: bookmarks.length,
    recentBookmarks: [...bookmarks].sort((a, b) => b.createdAt - a.createdAt).slice(0, 3),
    audioActive,
    audioPlaying,
  };
}
