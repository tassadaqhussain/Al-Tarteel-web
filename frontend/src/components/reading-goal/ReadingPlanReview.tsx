'use client';

import { useUi } from '@/components/i18n/LocaleProvider';
import { useSettingsStore } from '@/stores/settingsStore';
import { fmt } from '@/lib/i18n/format';
import { planName, timeLabel, unitLabel } from './labels';
import { prettySlug, weeklyAmount, type PlanDraft } from './plan';
import type { DisplayPrefs } from './ReadingPreferencesForm';

export function ReadingPlanReview({
  draft,
  prefs,
  onEdit,
}: {
  draft: PlanDraft;
  prefs: DisplayPrefs;
  onEdit: (step: 1 | 2) => void;
}) {
  const rj = useUi().readingJourney;
  const translationSlugs = useSettingsStore((s) => s.translationSlugs);
  const unit = unitLabel(rj, draft.unit);
  const target =
    draft.id === 'year' ? fmt(rj.planYear.target, { n: 46 }) : `${draft.amount} ${unit} · ${rj.dailyTarget.toLowerCase()}`;
  const weekly = draft.id === 'year' ? null : `${weeklyAmount(draft)} ${unit}`;
  const rows: [string, string, 1 | 2][] = [
    [rj.reviewPlan, planName(rj, draft.id), 1],
    [rj.dailyTarget, target, 1],
    ...(weekly ? ([[rj.weeklyTarget, weekly, 1]] as [string, string, 1 | 2][]) : []),
    [rj.frequency, draft.days.length === 7 ? rj.everyDay : fmt(rj.daysPerWeek, { n: draft.days.length }), 2],
    [rj.reviewTime, timeLabel(rj, draft.time, draft.customTime), 2],
    [rj.translation, prettySlug(translationSlugs[0]) || rj.noTranslation, 2],
    [rj.reciter, prettySlug(prefs.reciterSlug) || rj.defaultReciter, 2],
    [rj.reviewReminder, draft.reminder ? timeLabel(rj, draft.time, draft.customTime) : rj.reminderOff, 2],
  ];
  return (
    <section aria-labelledby="review-title" className="qp-card p-4 sm:p-6">
      <h2 id="review-title" className="font-serif text-xl font-bold text-ink">
        {rj.reviewTitle}
      </h2>
      <p className="mt-1 text-sm text-ink-3">{rj.reviewLead}</p>
      <dl className="mt-4">
        {rows.map(([k, v, step]) => (
          <div key={k} className="flex items-center justify-between gap-4 border-b border-line-subtle py-2.5 last:border-0">
            <dt className="text-xs text-ink-muted">{k}</dt>
            <dd className="flex items-center gap-3 text-sm font-semibold text-ink">
              <span className="text-end">{v}</span>
              <button type="button" onClick={() => onEdit(step)} className="min-h-11 px-1 text-xs font-semibold text-[var(--accent)] hover:underline">
                {rj.edit}
              </button>
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-xs text-ink-muted">{rj.localFirst}</p>
    </section>
  );
}
