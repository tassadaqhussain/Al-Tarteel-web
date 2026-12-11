'use client';
import { fmt } from '@/lib/i18n/format';
import { useUi } from '@/components/i18n/LocaleProvider';

import { useMemo } from 'react';
import Link from '@/components/i18n/LocaleLink';
import { useRouter } from 'next/navigation';
import { CheckCircle2, Circle } from 'lucide-react';
import type { LearningPlan } from '@/lib/learning-plans';
import { registerHref } from '@/lib/auth-redirect';
import { getSurahHref } from '@/lib/surah-meta';
import { useSettingsStore } from '@/stores/settingsStore';
import { useAuthStore } from '@/stores/authStore';
import { trackSelectContent, trackStartPlan } from '@/lib/analytics';
import { cn } from '@/lib/utils';

export function LearningPlanTracker({
  plan,
  readerHref,
}: {
  plan: LearningPlan;
  readerHref: string;
}) {
  const ui = useUi();
  const lp = ui.learningPlans;
  const router = useRouter();
  const progressMap = useSettingsStore((s) => s.learningProgress);
  const toggleDay = useSettingsStore((s) => s.toggleLearningDay);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const authStatus = useAuthStore((s) => s.status);
  const completed = progressMap[plan.slug] ?? [];

  const days = useMemo(() => {
    return Array.from({ length: plan.days }, (_, i) => i + 1);
  }, [plan.days]);

  const doneCount = completed.length;
  const pct = Math.round((doneCount / plan.days) * 100);

  const handleToggleDay = (day: number) => {
    const isStarting = doneCount === 0 && !completed.includes(day);
    toggleDay(plan.slug, day);
    if (isStarting) {
      trackStartPlan(plan.slug, plan.title);
    }
    trackSelectContent('learning_plan_day', `${plan.slug}:${day}`, `Day ${day} of ${plan.title}`);
  };

  return (
    <>
      {/* Header Progress Indicators */}
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <span className="rounded-md bg-white/20 px-3 py-1 text-xs font-semibold text-white">
          {fmt(ui.common.days, { n: plan.days })}
        </span>
        <span className="rounded-md bg-white/20 px-3 py-1 text-xs font-semibold text-white">
          {fmt(lp.complete, { done: doneCount, total: plan.days })}
        </span>
      </div>
      <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/20">
        <div className="h-full rounded-full bg-surface transition-all" style={{ width: `${pct}%` }} />
      </div>

      {/* Daily Lessons List */}
      <div className="mt-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-white">{lp.dailyLessons}</h2>
          {authStatus !== 'loading' && !isAuthenticated && (
            <button
              type="button"
              onClick={() => {
                trackStartPlan(plan.slug, plan.title);
                router.push(registerHref(`/learning-plans/${plan.slug}`));
              }}
              className="rounded-md border border-white/30 bg-white/15 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-white/25"
            >
              {lp.createAccount}
            </button>
          )}
        </div>
        <div className="grid gap-2 lg:grid-cols-2 2xl:grid-cols-3">
          {days.map((day) => {
            const done = completed.includes(day);
            return (
              <div
                key={day}
                className={cn(
                  'flex items-stretch rounded-2xl border bg-surface transition',
                  done ? 'border-[var(--accent)]/40' : 'border-line hover:border-[var(--accent)]/40'
                )}
              >
                <button
                  type="button"
                  aria-pressed={done}
                  onClick={() => handleToggleDay(day)}
                  className="flex min-w-0 flex-1 items-center gap-4 rounded-s-2xl px-4 py-4 text-start"
                >
                  {done ? (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--accent)]" aria-hidden />
                  ) : (
                    <Circle className="h-5 w-5 shrink-0 text-ink-faint" aria-hidden />
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-ink">{fmt(lp.dayN, { n: day })}</span>
                    <span className="block text-sm text-ink-muted">
                      {plan.surahNumber
                        ? fmt(lp.reflectLesson, { surah: plan.surahNumber, day, total: plan.days })
                        : fmt(lp.studyLesson, { day, total: plan.days })}
                    </span>
                  </span>
                </button>
                <Link
                  href={
                    plan.versePerDay && plan.surahNumber
                      ? getSurahHref(plan.surahNumber, { ayahNumber: day })
                      : readerHref
                  }
                  className="flex min-w-11 shrink-0 items-center rounded-e-2xl px-4 text-sm font-medium text-[var(--accent)] hover:underline"
                >
                  {lp.read}
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}

