import { Check } from 'lucide-react';
import { fmt } from '@/lib/i18n/format';
import { cn } from '@/lib/utils';
import type { UiDict } from '@/lib/i18n/ui/en';

/** Desktop: horizontal labelled steps. Mobile: "Step n of 3" with a thin progress bar. */
export function ReadingGoalStepper({
  rj,
  step,
  onGo,
}: {
  rj: UiDict['readingJourney'];
  step: 1 | 2 | 3;
  onGo: (s: 1 | 2 | 3) => void;
}) {
  const labels = [rj.step1, rj.step2, rj.step3];
  return (
    <nav aria-label={rj.stepsAria}>
      <div className="sm:hidden">
        <p className="text-xs font-semibold text-ink-2">
          {fmt(rj.stepOf, { n: step })} · <span className="text-ink">{labels[step - 1]}</span>
        </p>
        <div
          role="progressbar"
          aria-valuemin={1}
          aria-valuemax={3}
          aria-valuenow={step}
          aria-label={fmt(rj.stepOf, { n: step })}
          className="mt-2 h-1 overflow-hidden rounded-full bg-line-strong"
        >
          <div className="h-full bg-[var(--accent)] transition-all" style={{ width: `${(step / 3) * 100}%` }} />
        </div>
      </div>
      <ol className="hidden items-center gap-3 sm:flex">
        {labels.map((label, i) => {
          const n = (i + 1) as 1 | 2 | 3;
          const done = n < step;
          const on = n === step;
          return (
            <li key={label} className="flex flex-1 items-center gap-3 last:flex-none">
              <button
                type="button"
                disabled={n > step}
                onClick={() => onGo(n)}
                aria-current={on ? 'step' : undefined}
                className="flex min-h-11 items-center gap-2.5 disabled:cursor-default"
              >
                <span
                  className={cn(
                    'flex h-8 w-8 items-center justify-center rounded-full border text-sm font-bold',
                    on && 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)]',
                    done && 'border-[var(--accent)] bg-surface-3 text-[var(--accent)]',
                    !on && !done && 'border-line-strong text-ink-muted',
                  )}
                >
                  {done ? <Check className="h-4 w-4" aria-hidden /> : n}
                </span>
                <span className={cn('text-sm font-semibold', on ? 'text-ink' : 'text-ink-muted')}>{label}</span>
              </button>
              {n < 3 && <span aria-hidden className={cn('h-px flex-1', done ? 'bg-[var(--accent)]' : 'bg-line-strong')} />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
