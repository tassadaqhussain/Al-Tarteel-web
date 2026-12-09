'use client';

import { useUi } from '@/components/i18n/LocaleProvider';
import { cn } from '@/lib/utils';

/** Seven day chips. Order follows the week starting Sunday; at least one day is required. */
export function ReadingScheduleSelector({
  days,
  onChange,
  error,
}: {
  days: number[];
  onChange: (d: number[]) => void;
  error?: boolean;
}) {
  const rj = useUi().readingJourney;
  const toggle = (d: number) => onChange(days.includes(d) ? days.filter((x) => x !== d) : [...days, d].sort());
  return (
    <div>
      <div role="group" aria-label={rj.frequency} className="grid grid-cols-7 gap-1.5">
        {rj.days.map((label, d) => {
          const on = days.includes(d);
          return (
            <button
              key={d}
              type="button"
              aria-pressed={on}
              aria-label={rj.daysFull[d]}
              onClick={() => toggle(d)}
              className={cn(
                'min-h-11 rounded-lg border text-xs font-semibold transition',
                on ? 'border-[var(--accent)] bg-surface-3 text-ink' : 'border-line bg-surface text-ink-muted hover:bg-surface-2',
              )}
            >
              {label}
            </button>
          );
        })}
      </div>
      {error && (
        <p role="alert" className="mt-1.5 text-xs font-medium text-[rgb(var(--qp-gold-text))]">
          {rj.errDays}
        </p>
      )}
    </div>
  );
}
