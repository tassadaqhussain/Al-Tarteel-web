'use client';

import { useMemo } from 'react';
import { useMounted } from '@/components/journey/useJourney';
import { useSettingsStore } from '@/stores/settingsStore';
import { planProgress, type PlanProgress } from '@/lib/learning/catalog';
import type { LearningPlan } from '@/lib/learning-plans';

const EMPTY_PROGRESS: Record<string, number[]> = {};
const EMPTY_LAST: Record<string, number> = {};

/**
 * The single progress source for every Learning Plans surface. It reads the
 * persisted settings store, so cards, the plan panel, lessons and My Learning
 * can never disagree. Before hydration it reports "no progress" so the server
 * HTML and the first client render match.
 */
export function useLearningProgress() {
  const mounted = useMounted();
  const storedProgress = useSettingsStore((s) => s.learningProgress);
  const storedLast = useSettingsStore((s) => s.learningLast);
  const storedSaved = useSettingsStore((s) => s.learningSaved);
  const progress = mounted ? storedProgress : EMPTY_PROGRESS;
  const last = mounted ? storedLast : EMPTY_LAST;
  const saved = useMemo(() => (mounted ? storedSaved : []), [mounted, storedSaved]);

  return useMemo(
    () => ({
      mounted,
      progress,
      last,
      saved,
      of: (plan: LearningPlan): PlanProgress => planProgress(plan, progress, last),
    }),
    [mounted, progress, last, saved],
  );
}
