'use client';

import { Bell } from 'lucide-react';
import { useUi } from '@/components/i18n/LocaleProvider';
import { cn } from '@/lib/utils';

/** Opt-in, off by default. Stores a preference only; never requests location or notification permission. */
export function ReadingReminderSettings({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  const rj = useUi().readingJourney;
  return (
    <div className="rounded-lg border border-line bg-surface p-3.5">
      <button
        type="button"
        role="switch"
        aria-checked={on}
        onClick={() => onChange(!on)}
        className="flex min-h-11 w-full items-center justify-between gap-3 text-start"
      >
        <span className="flex items-center gap-2.5 text-sm font-semibold text-ink">
          <Bell className="h-4 w-4 text-[var(--accent)]" aria-hidden />
          {rj.reminderLabel}
        </span>
        <span aria-hidden className={cn('flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition', on ? 'bg-[var(--accent)]' : 'bg-line-strong')}>
          <span className={cn('h-5 w-5 rounded-full bg-white transition', on ? 'translate-x-5 rtl:-translate-x-5' : '')} />
        </span>
      </button>
      <p className="mt-1 text-xs leading-5 text-ink-muted">{rj.reminderNote}</p>
    </div>
  );
}
