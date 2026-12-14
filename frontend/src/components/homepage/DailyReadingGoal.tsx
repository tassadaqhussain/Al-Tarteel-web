'use client';

import { Flame, Target } from 'lucide-react';
import Link from '@/components/i18n/LocaleLink';
import { useUi } from '@/components/i18n/LocaleProvider';
import { useJourneyProgress } from '@/components/journey/useJourney';
import { localDateKey } from '@/lib/daily-motivation/messages';
import { computeStreak } from '@/lib/daily-motivation/streak';
import { fmt } from '@/lib/i18n/format';
import { useDailyMotivationStore } from '@/stores/dailyMotivationStore';
import { cn } from '@/lib/utils';
import { PRIMARY_BUTTON } from './ContinueReadingPanel';

/** Today's progress against the goal the reader chose; no goal, no numbers. */
export function DailyReadingGoal({ className }: { className?: string }) {
  const ui = useUi();
  const h = ui.homeV2;
  const p = useJourneyProgress();
  const activeDays = useDailyMotivationStore((s) => s.activeDays);
  const timezone = useDailyMotivationStore((s) => s.timezone);
  const streak = computeStreak(activeDays, localDateKey(timezone)).current;
  const label = ui.journey.menuReadingGoal;
  const summary =
    p.goalType === 'read_minutes'
      ? fmt(h.goalMinutes, { current: p.current, target: p.target })
      : p.goalType === 'tajweed_rule'
        ? `${ui.journey.stepTajweed}: ${p.current} / ${p.target}`
        : fmt(h.goalVerses, { current: p.current, target: p.target });

  return (
    <section aria-labelledby="goal-title" className={cn('qp-panel flex flex-col p-4 sm:p-5 md:min-h-[184px]', className)}>
      <div className="flex items-center gap-2.5">
        <span className="qp-icon-coral">
          <Target className="h-[18px] w-[18px]" aria-hidden />
        </span>
        <h2 id="goal-title" className="text-sm font-semibold text-ink-2">
          {label}
        </h2>
        {p.mounted && streak > 0 ? (
          <span className="ms-auto inline-flex items-center gap-1 rounded-md bg-surface-2 px-2.5 py-1 text-xs font-semibold text-ink-2">
            <Flame className="h-3.5 w-3.5 text-[#8A5E14] dark:text-amber-300" aria-hidden />
            {fmt(ui.today.streakDays, { n: streak })}
          </span>
        ) : null}
      </div>

      {!p.mounted ? (
        <div className="mt-4 space-y-3" aria-busy="true">
          <div className="qp-skeleton h-6 w-40" />
          <div className="qp-skeleton h-2 w-full" />
          <div className="qp-skeleton h-4 w-24" />
        </div>
      ) : !p.hasCustomGoal ? (
        <>
          <p className="mt-3 text-[13px] leading-relaxed text-ink-muted">{h.noGoal}</p>
          <div className="mt-auto pt-3">
            <Link href="/reading-goal" className={PRIMARY_BUTTON}>
              {h.setGoal}
            </Link>
          </div>
        </>
      ) : (
        <>
          <p className="qp-heading mt-3 font-serif text-lg font-bold">{p.goalMet ? ui.today.goalComplete : summary}</p>
          <div className="mt-3 flex items-center gap-3">
            <div
              role="progressbar"
              aria-label={label}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={p.pct}
              aria-valuetext={summary}
              className="h-2 flex-1 overflow-hidden rounded-full bg-line"
            >
              <div className="h-full rounded-full bg-[rgb(var(--qp-teal))]" style={{ width: `${p.pct}%` }} />
            </div>
            <span className="text-sm font-semibold tabular-nums text-ink">{p.pct}%</span>
          </div>
          <Link href="/reading-goal" className="qp-action mt-auto self-start">
            {h.manageGoal}
          </Link>
        </>
      )}
    </section>
  );
}
