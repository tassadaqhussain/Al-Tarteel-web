'use client';

import Link from '@/components/i18n/LocaleLink';
import { ArrowRight, Flame } from 'lucide-react';
import { useUi } from '@/components/i18n/LocaleProvider';
import { fmt } from '@/lib/i18n/format';
import { cn } from '@/lib/utils';
import { useJourneyProgress } from './useJourney';

export function DailyGoalCard({ className }: { className?: string }) {
  const t = useUi().today;
  const p = useJourneyProgress();
  const r = 30;
  const circ = 2 * Math.PI * r;
  const unit = p.goalType === 'read_minutes' ? 'min' : p.goalType === 'tajweed_rule' ? '' : 'ayahs';

  return (
    <section aria-label={t.dailyGoal} className={cn('qp-card p-5', className)}>
      <div className="flex items-center justify-between gap-2">
        <p className="qp-eyebrow">{t.dailyGoal}</p>
        {p.mounted ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-surface-3 px-2.5 py-1 text-xs font-semibold text-ink-2">
            <Flame className="h-3.5 w-3.5 text-[rgb(var(--qp-gold-text))]" aria-hidden />
            {p.goalMet ? t.goalMet : p.current > 0 ? t.activeToday : t.startStreak}
          </span>
        ) : null}
      </div>

      {!p.mounted ? (
        <div className="mt-4 flex items-center gap-4" aria-busy="true">
          <div className="qp-skeleton h-[76px] w-[76px] rounded-full" />
          <div className="qp-skeleton h-10 flex-1" />
        </div>
      ) : (
        <div className="mt-4 flex items-center gap-4">
          <div className="relative h-[76px] w-[76px] shrink-0">
            <svg viewBox="0 0 76 76" className="h-full w-full -rotate-90 rtl:rotate-90" aria-hidden>
              <circle cx="38" cy="38" r={r} fill="none" strokeWidth="6" className="stroke-line-strong" />
              <circle
                cx="38"
                cy="38"
                r={r}
                fill="none"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={circ}
                strokeDashoffset={circ - (p.pct / 100) * circ}
                className="stroke-[rgb(var(--c-gold))] transition-[stroke-dashoffset] duration-500"
              />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-ink">{p.pct}%</span>
          </div>
          <div className="min-w-0">
            <p className="text-2xl font-bold tabular-nums text-ink">
              {p.current} / {p.target}{' '}
              {unit ? <span className="text-sm font-medium text-ink-muted">{unit}</span> : null}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-ink-muted">
              {p.goalMet
                ? t.goalComplete
                : fmt(p.goalType === 'read_minutes' ? t.readMinutesHabit : t.readAyahsHabit, { n: p.target })}
            </p>
          </div>
        </div>
      )}

      <Link
        href="/reading-goal"
        className="mt-4 inline-flex min-h-11 w-full items-center justify-between rounded-lg border border-line-strong px-3.5 text-xs font-semibold text-ink-2 transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
      >
        <span>{t.adjustGoal}</span>
        <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden />
      </Link>
    </section>
  );
}
