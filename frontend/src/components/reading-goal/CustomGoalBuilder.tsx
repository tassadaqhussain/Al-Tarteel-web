'use client';

import { Minus, Plus } from 'lucide-react';
import { useUi } from '@/components/i18n/LocaleProvider';
import { fmt } from '@/lib/i18n/format';
import type { PlanUnit } from '@/stores/settingsStore';
import { cn } from '@/lib/utils';
import { LIMITS, requiredPerDay, validate, type PlanDraft } from './plan';
import { ReadingScheduleSelector } from './ReadingScheduleSelector';

export function CustomGoalBuilder({ draft, onChange }: { draft: PlanDraft; onChange: (d: PlanDraft) => void }) {
  const rj = useUi().readingJourney;
  const errors = validate(draft);
  const lim = LIMITS[draft.unit];
  const set = (patch: Partial<PlanDraft>) => onChange({ ...draft, ...patch });
  const clamp = (n: number) => Math.min(lim.max, Math.max(lim.min, n));
  const units: [PlanUnit, string][] = [
    ['minutes', rj.unitMinutes],
    ['ayahs', rj.unitAyahs],
    ['pages', rj.unitPages],
  ];
  const need = requiredPerDay(draft);
  const unitShort = draft.unit === 'pages' ? rj.unitShortPages : rj.unitShortAyahs;
  const today = new Date().toISOString().slice(0, 10);
  const stepBtn =
    'flex h-11 w-11 items-center justify-center rounded-lg border border-line-strong text-ink-2 transition hover:border-[var(--accent)] hover:text-[var(--accent)] disabled:opacity-40';

  return (
    <div className="qp-card space-y-5 p-4 sm:p-5">
      <div>
        <p className="qp-eyebrow mb-2">{rj.measure}</p>
        <div role="radiogroup" aria-label={rj.measure} className="grid grid-cols-3 gap-1.5">
          {units.map(([u, label]) => (
            <button
              key={u}
              type="button"
              role="radio"
              aria-checked={draft.unit === u}
              onClick={() => set({ unit: u, amount: Math.min(LIMITS[u].max, Math.max(LIMITS[u].min, u === 'minutes' ? 10 : u === 'pages' ? 2 : 10)) })}
              className={cn(
                'min-h-11 rounded-lg border px-2 text-xs font-semibold transition',
                draft.unit === u ? 'border-[var(--accent)] bg-surface-3 text-ink' : 'border-line bg-surface text-ink-2 hover:bg-surface-2',
              )}
            >
              {label}
            </button>
          ))}
        </div>
        {draft.unit === 'pages' && <p className="mt-1.5 text-xs text-ink-muted">{rj.pagesNote}</p>}
      </div>

      <div>
        <label htmlFor="goal-amount" className="qp-eyebrow mb-2 block">
          {rj.amount}
        </label>
        <div className="flex items-center gap-2">
          <button type="button" aria-label={rj.decrease} disabled={draft.amount <= lim.min} onClick={() => set({ amount: clamp(draft.amount - 1) })} className={stepBtn}>
            <Minus className="h-4 w-4" aria-hidden />
          </button>
          <input
            id="goal-amount"
            type="number"
            inputMode="numeric"
            min={lim.min}
            max={lim.max}
            value={Number.isNaN(draft.amount) ? '' : draft.amount}
            onChange={(e) => set({ amount: e.target.value === '' ? NaN : Math.trunc(Number(e.target.value)) })}
            aria-invalid={Boolean(errors.amount)}
            aria-describedby={errors.amount ? 'goal-amount-err' : undefined}
            className="min-h-11 w-24 rounded-lg border border-line bg-surface text-center text-lg font-bold tabular-nums text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
          />
          <button type="button" aria-label={rj.increase} disabled={draft.amount >= lim.max} onClick={() => set({ amount: clamp((draft.amount || 0) + 1) })} className={stepBtn}>
            <Plus className="h-4 w-4" aria-hidden />
          </button>
          <input
            type="range"
            aria-label={rj.amount}
            min={lim.min}
            max={Math.min(lim.max, draft.unit === 'ayahs' ? 100 : lim.max)}
            value={Number.isNaN(draft.amount) ? lim.min : Math.min(draft.amount, draft.unit === 'ayahs' ? 100 : lim.max)}
            onChange={(e) => set({ amount: Number(e.target.value) })}
            className="ms-2 hidden h-11 min-w-0 flex-1 accent-[var(--accent)] sm:block"
          />
        </div>
        {errors.amount && (
          <p id="goal-amount-err" role="alert" className="mt-1.5 text-xs font-medium text-[rgb(var(--qp-gold-text))]">
            {fmt(rj.errAmount, errors.amount)}
          </p>
        )}
      </div>

      <div>
        <p className="qp-eyebrow mb-2">{rj.frequency}</p>
        <ReadingScheduleSelector days={draft.days} onChange={(days) => set({ days })} error={Boolean(errors.days)} />
      </div>

      <div>
        <label htmlFor="goal-date" className="qp-eyebrow mb-2 block">
          {rj.completionDate}
        </label>
        <div className="flex items-center gap-2">
          <input
            id="goal-date"
            type="date"
            min={today}
            value={draft.targetDate}
            onChange={(e) => set({ targetDate: e.target.value })}
            aria-invalid={Boolean(errors.date)}
            className="min-h-11 rounded-lg border border-line bg-surface px-3 text-sm text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
          />
          {draft.targetDate && (
            <button type="button" onClick={() => set({ targetDate: '' })} className="min-h-11 px-2 text-xs font-semibold text-[var(--accent)]">
              {rj.clearDate}
            </button>
          )}
        </div>
        {errors.date && (
          <p role="alert" className="mt-1.5 text-xs font-medium text-[rgb(var(--qp-gold-text))]">
            {rj.errDate}
          </p>
        )}
        {need && !errors.date && (
          <p className="mt-1.5 text-xs text-ink-3">
            {fmt(rj.estFinishBy, { date: draft.targetDate, n: need, unit: unitShort })}
          </p>
        )}
      </div>
    </div>
  );
}
