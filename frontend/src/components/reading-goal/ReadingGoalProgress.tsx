'use client';

import { useState } from 'react';
import Link from '@/components/i18n/LocaleLink';
import { ArrowRight, Pause, Pencil, Play, RefreshCw, RotateCcw } from 'lucide-react';
import { useUi } from '@/components/i18n/LocaleProvider';
import { useJourneyProgress } from '@/components/journey/useJourney';
import { fmt } from '@/lib/i18n/format';
import { getAyahPath } from '@/lib/surah-meta';
import { useSettingsStore } from '@/stores/settingsStore';
import { planName, unitLabel } from './labels';
import { draftFromPlan } from './plan';

/**
 * Panel for people who already have a plan. Shows only real counted activity from the same
 * source as the homepage Daily Goal; pausing or resetting never touches reading history.
 */
export function ReadingGoalProgress({
  onEdit,
  onChange,
  onPause,
  onReset,
}: {
  onEdit: () => void;
  onChange: () => void;
  onPause: (paused: boolean) => void;
  onReset: () => void;
}) {
  const rj = useUi().readingJourney;
  const goal = useSettingsStore((s) => s.readingGoal);
  const lastRead = useSettingsStore((s) => s.lastRead);
  const p = useJourneyProgress();
  const [confirm, setConfirm] = useState(false);
  if (!goal) return null;
  const paused = Boolean(goal.plan?.paused);
  const isYear = goal.id === 'year';
  const unit = p.goalType === 'read_minutes' ? rj.unitShortMinutes : p.goalType === 'read_page' ? rj.unitShortPages : unitLabel(rj, 'ayahs');
  const href = lastRead ? getAyahPath(lastRead.surahNumber, lastRead.ayahNumber) : '/al-fatihah';
  const btn =
    'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-line-strong px-4 text-sm font-semibold text-ink-2 transition hover:border-[var(--accent)] hover:text-[var(--accent)]';

  return (
    <section aria-labelledby="existing-plan" className="qp-card p-5 sm:p-6">
      <p className="qp-eyebrow">{rj.existingEyebrow}</p>
      <h2 id="existing-plan" className="mt-1 font-serif text-2xl font-bold text-ink">
        {planName(rj, goal.id)}
      </h2>
      <div className="mt-4 rounded-lg bg-surface-2 p-4">
        <p className="qp-eyebrow">{rj.existingToday}</p>
        {paused ? (
          <p className="mt-1 text-sm text-ink-2">{rj.existingPaused}</p>
        ) : isYear ? (
          <p className="mt-1 text-sm text-ink-2">{rj.existingNoTarget}</p>
        ) : (
          <>
            <p className="mt-1 text-lg font-bold tabular-nums text-ink">
              {fmt(rj.existingTodayOf, { current: p.current, target: p.target, unit })}
            </p>
            <div role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={p.pct} className="mt-2 h-1.5 overflow-hidden rounded-full bg-line-strong">
              <div className="h-full bg-[rgb(var(--c-gold))]" style={{ width: `${p.pct}%` }} />
            </div>
          </>
        )}
      </div>
      <p className="mt-3 text-xs text-ink-muted">{rj.missedKind}</p>

      <div className="mt-5 flex flex-wrap gap-2.5">
        <Link href={href} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-contrast)] hover:opacity-90">
          {rj.continueReading}
          <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden />
        </Link>
        <button type="button" onClick={onEdit} className={btn}>
          <Pencil className="h-4 w-4" aria-hidden />
          {rj.editGoal}
        </button>
        <button type="button" onClick={onChange} className={btn}>
          <RefreshCw className="h-4 w-4" aria-hidden />
          {rj.changePlan}
        </button>
        {!isYear && (
          <button type="button" onClick={() => onPause(!paused)} className={btn}>
            {paused ? <Play className="h-4 w-4" aria-hidden /> : <Pause className="h-4 w-4" aria-hidden />}
            {paused ? rj.resume : rj.pause}
          </button>
        )}
        <button type="button" onClick={() => setConfirm(true)} className={btn}>
          <RotateCcw className="h-4 w-4" aria-hidden />
          {rj.reset}
        </button>
      </div>
      <p className="mt-3 text-xs text-ink-muted">{rj.changeNote}</p>

      {confirm && (
        <div role="alertdialog" aria-labelledby="reset-title" aria-describedby="reset-body" className="mt-4 rounded-lg border border-[rgb(var(--c-gold))] bg-surface p-4">
          <p id="reset-title" className="text-sm font-bold text-ink">
            {rj.resetTitle}
          </p>
          <p id="reset-body" className="mt-1 text-xs leading-5 text-ink-3">
            {rj.resetBody}
          </p>
          <div className="mt-3 flex gap-2">
            <button type="button" autoFocus onClick={() => setConfirm(false)} className={btn}>
              {rj.cancel}
            </button>
            <button
              type="button"
              onClick={() => {
                setConfirm(false);
                onReset();
              }}
              className="min-h-11 rounded-lg bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--accent-contrast)]"
            >
              {rj.resetConfirm}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
