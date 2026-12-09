'use client';

import { CalendarDays } from 'lucide-react';
import { useAppLocale, useUi } from '@/components/i18n/LocaleProvider';
import { fmt } from '@/lib/i18n/format';
import { TOTAL_PROGRAM_WEEKS, formatVerseLabel, getCalendarWeek, getCurrentProgramWeek } from '@/lib/quranic-calendar';
import { cn } from '@/lib/utils';
import { planName, unitLabel } from './labels';
import { AYAHS_PER_JUZ, TOTAL_AYAHS, estimateCompletion, weeklyAmount, type PlanDraft } from './plan';

/** Live summary of the selected plan. Everything shown here is planned, never completed activity. */
export function ReadingPlanPreview({ draft, valid }: { draft: PlanDraft; valid: boolean }) {
  const rj = useUi().readingJourney;
  const locale = useAppLocale();
  const isYear = draft.id === 'year';
  const unit = unitLabel(rj, draft.unit);
  const done = valid ? estimateCompletion(draft) : null;
  const week = isYear ? getCalendarWeek(getCurrentProgramWeek()) ?? getCalendarWeek(1) : undefined;
  const allDays = draft.days.length === 7;
  const row = (k: string, v: string) => (
    <div className="flex items-baseline justify-between gap-4 border-b border-line-subtle py-2 last:border-0">
      <dt className="text-xs text-ink-muted">{k}</dt>
      <dd className="text-end text-sm font-semibold text-ink">{v}</dd>
    </div>
  );

  return (
    <aside aria-labelledby="plan-preview-title" aria-live="polite" className="qp-card p-4 sm:p-5">
      <p className="qp-eyebrow">{rj.previewTitle}</p>
      <h2 id="plan-preview-title" className="mt-1 font-serif text-xl font-bold text-ink">
        {planName(rj, draft.id)}
      </h2>
      <p className="mt-1 inline-flex rounded-full border border-[rgb(var(--c-gold))]/60 px-2.5 py-0.5 text-[11px] font-semibold text-[rgb(var(--qp-gold-text))]">
        {rj.planned}
      </p>

      <dl className="mt-3">
        {!isYear && valid && row(rj.dailyTarget, `${draft.amount} ${unit}`)}
        {!isYear && valid && row(rj.weeklyTarget, `${weeklyAmount(draft)} ${unit}`)}
        {isYear && row(rj.weeklyTarget, fmt(rj.planYear.target, { n: TOTAL_PROGRAM_WEEKS }))}
        {row(rj.frequency, allDays ? rj.everyDay : fmt(rj.daysPerWeek, { n: draft.days.length }))}
        {!isYear &&
          row(
            rj.estCompletion,
            done ? done.toLocaleDateString(locale, { year: 'numeric', month: 'short', day: 'numeric' }) : '—',
          )}
      </dl>

      {!isYear && draft.unit === 'minutes' && <p className="mt-2 text-xs text-ink-muted">{rj.estUnavailable}</p>}
      {draft.id === 'days-30' && (
        <p className="mt-2 text-xs text-ink-muted">{fmt(rj.juzNote, { n: AYAHS_PER_JUZ, total: TOTAL_AYAHS.toLocaleString(locale) })}</p>
      )}

      {isYear && week ? (
        <div className="mt-3 rounded-lg bg-surface-2 p-3">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-ink">
            <CalendarDays className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden />
            {fmt(rj.thisWeekYear, { n: week.week, total: TOTAL_PROGRAM_WEEKS })}
          </p>
          <p className="mt-1 text-xs leading-5 text-ink-3">
            {formatVerseLabel(week.start)} → {formatVerseLabel(week.end)}
          </p>
          <p className="mt-2 text-xs text-ink-muted">{rj.yearNote}</p>
        </div>
      ) : (
        valid && (
          <div className="mt-4">
            <p className="qp-eyebrow mb-2">{rj.schedulePreview}</p>
            <ol className="grid grid-cols-7 gap-1">
              {rj.days.map((d, i) => {
                const on = draft.days.includes(i);
                return (
                  <li
                    key={d}
                    className={cn(
                      'flex flex-col items-center rounded-md border py-1.5 text-[11px]',
                      on ? 'border-[rgb(var(--c-gold))]/60 bg-surface-3 text-ink' : 'border-line-subtle text-ink-faint',
                    )}
                  >
                    <span className="font-semibold">{d}</span>
                    <span className="tabular-nums">{on ? draft.amount : '–'}</span>
                  </li>
                );
              })}
            </ol>
          </div>
        )
      )}
      <p className="mt-3 text-[11px] leading-5 text-ink-muted">{rj.plannedNote}</p>
    </aside>
  );
}
